"use server";

import { revalidatePublicPosts } from "@/lib/admin/revalidate";
import { isValidSlug, slugify } from "@/lib/admin/slug";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface SavePostInput {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  categoryId: string | null;
  tagIds: string[];
  coverMediaId: string | null;
  status: "draft" | "published";
}

export interface SavePostResult {
  id?: string;
  slug?: string;
  publishedAt?: string | null;
  error?: string;
}

export async function savePostAction(
  input: SavePostInput,
): Promise<SavePostResult> {
  await requireAdmin("/admin/login");

  const title = input.title.trim();
  const slug = slugify(input.slug || title);
  const excerpt = input.excerpt.trim();
  const content = input.content;

  if (!title) {
    return { error: "Title is required." };
  }
  if (!isValidSlug(slug)) {
    return {
      error: "Slug must contain lowercase letters, numbers, and hyphens only.",
    };
  }
  if (!content.trim()) {
    return { error: "MDX content cannot be empty." };
  }

  const supabase = await createSupabaseServerClient();

  // Check slug uniqueness
  let slugQuery = supabase.from("posts").select("id").eq("slug", slug);
  if (input.id) {
    slugQuery = slugQuery.neq("id", input.id);
  }
  const { data: existingSlug } = await slugQuery.maybeSingle();
  if (existingSlug) {
    return { error: `The slug "${slug}" is already used by another post.` };
  }

  let previousSlug: string | null = null;
  let existingPublishedAt: string | null = null;

  if (input.id) {
    const { data: existingPost } = await supabase
      .from("posts")
      .select("slug, published_at")
      .eq("id", input.id)
      .maybeSingle();

    if (!existingPost) {
      return { error: "Post not found." };
    }
    previousSlug = existingPost.slug;
    existingPublishedAt = existingPost.published_at;
  }

  const publishedAt =
    input.status === "published"
      ? (existingPublishedAt ?? new Date().toISOString())
      : existingPublishedAt;

  let savedId = input.id;

  if (input.id) {
    const { error: updateError } = await supabase
      .from("posts")
      .update({
        title,
        slug,
        excerpt,
        content,
        category_id: input.categoryId || null,
        cover_media_id: input.coverMediaId || null,
        status: input.status,
        published_at: publishedAt,
      })
      .eq("id", input.id);

    if (updateError) {
      return { error: updateError.message };
    }
  } else {
    const { data: inserted, error: insertError } = await supabase
      .from("posts")
      .insert({
        title,
        slug,
        excerpt,
        content,
        category_id: input.categoryId || null,
        cover_media_id: input.coverMediaId || null,
        status: input.status,
        published_at: publishedAt,
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      return { error: insertError?.message ?? "Failed to create post." };
    }
    savedId = inserted.id;
  }

  if (savedId) {
    // Sync post_tags
    await supabase.from("post_tags").delete().eq("post_id", savedId);
    if (input.tagIds.length > 0) {
      const uniqueTagIds = Array.from(new Set(input.tagIds));
      const { error: tagError } = await supabase.from("post_tags").insert(
        uniqueTagIds.map((tagId) => ({
          post_id: savedId!,
          tag_id: tagId,
        })),
      );
      if (tagError) {
        return { error: `Post saved, but failed to sync tags: ${tagError.message}` };
      }
    }
  }

  revalidatePublicPosts(slug);
  if (previousSlug && previousSlug !== slug) {
    revalidatePublicPosts(previousSlug);
  }

  return { id: savedId, slug, publishedAt };
}

export async function deletePostAction(
  id: string,
): Promise<{ error?: string }> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const { data: existing } = await supabase
    .from("posts")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) {
    return { error: error.message };
  }

  revalidatePublicPosts(existing?.slug);
  return {};
}
