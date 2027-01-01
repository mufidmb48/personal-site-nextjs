"use server";

import type { AdminTaxonomyItem } from "@/lib/admin/queries";
import { revalidateTaxonomy } from "@/lib/admin/revalidate";
import { isValidSlug, slugify } from "@/lib/admin/slug";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type TaxonomyKind = "categories" | "tags";

export interface TaxonomyActionResult {
  item?: AdminTaxonomyItem;
  error?: string;
}

export async function createTaxonomyAction(
  kind: TaxonomyKind,
  rawName: string,
  rawSlug: string,
): Promise<TaxonomyActionResult> {
  await requireAdmin("/admin/login");

  const name = rawName.trim();
  const slug = slugify(rawSlug || name);

  if (!name) {
    return { error: "Name is required." };
  }

  if (!isValidSlug(slug)) {
    return { error: "Slug must contain lowercase letters, numbers, and hyphens only." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from(kind)
    .insert({ name, slug })
    .select("id, name, slug, created_at")
    .single();

  if (error || !data) {
    if (error?.code === "23505") {
      return { error: "A record with this name or slug already exists." };
    }
    return { error: error?.message ?? "Failed to create item." };
  }

  revalidateTaxonomy();

  return {
    item: {
      id: data.id,
      name: data.name,
      slug: data.slug,
      createdAt: data.created_at,
      postCount: 0,
    },
  };
}

export async function updateTaxonomyAction(
  kind: TaxonomyKind,
  id: string,
  rawName: string,
  rawSlug: string,
): Promise<TaxonomyActionResult> {
  await requireAdmin("/admin/login");

  const name = rawName.trim();
  const slug = slugify(rawSlug || name);

  if (!name) {
    return { error: "Name is required." };
  }

  if (!isValidSlug(slug)) {
    return { error: "Slug must contain lowercase letters, numbers, and hyphens only." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from(kind)
    .update({ name, slug })
    .eq("id", id)
    .select("id, name, slug, created_at")
    .single();

  if (error || !data) {
    if (error?.code === "23505") {
      return { error: "Another record already uses this name or slug." };
    }
    return { error: error?.message ?? "Failed to update item." };
  }

  revalidateTaxonomy();

  return {
    item: {
      id: data.id,
      name: data.name,
      slug: data.slug,
      createdAt: data.created_at,
      postCount: 0,
    },
  };
}

export async function deleteTaxonomyAction(
  kind: TaxonomyKind,
  id: string,
): Promise<{ error?: string }> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  if (kind === "categories") {
    const { count } = await supabase
      .from("posts")
      .select("*", { count: "exact", head: true })
      .eq("category_id", id);

    if ((count ?? 0) > 0) {
      return {
        error: `Cannot delete: ${count} post(s) currently use this category. Reassign them first.`,
      };
    }
  } else {
    const { count } = await supabase
      .from("post_tags")
      .select("*", { count: "exact", head: true })
      .eq("tag_id", id);

    if ((count ?? 0) > 0) {
      return {
        error: `Cannot delete: ${count} post(s) currently use this tag. Remove the tag from those posts first.`,
      };
    }
  }

  const { error } = await supabase.from(kind).delete().eq("id", id);
  if (error) {
    return { error: error.message };
  }

  revalidateTaxonomy();
  return {};
}
