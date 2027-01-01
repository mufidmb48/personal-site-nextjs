"use server";

import { revalidatePublicProjects } from "@/lib/admin/revalidate";
import { isValidSlug, slugify } from "@/lib/admin/slug";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ProjectLink } from "@/types/content";

export interface SaveProjectInput {
  id?: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  coverMediaId: string | null;
  technologies: string[];
  links: ProjectLink[];
  featured: boolean;
  year: string | null;
  status: "draft" | "published" | "archived";
}

export interface SaveProjectResult {
  id?: string;
  slug?: string;
  error?: string;
}

const VALID_LINK_KINDS = new Set(["repository", "live", "documentation"]);

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function saveProjectAction(
  input: SaveProjectInput,
): Promise<SaveProjectResult> {
  await requireAdmin("/admin/login");

  const title = input.title.trim();
  const slug = slugify(input.slug || title);
  const description = input.description.trim();
  const content = input.content;
  const year = input.year?.trim() || null;

  if (!title) {
    return { error: "Project title is required." };
  }
  if (!isValidSlug(slug)) {
    return {
      error: "Slug must contain lowercase letters, numbers, and hyphens only.",
    };
  }
  if (!content.trim()) {
    return { error: "Project MDX content cannot be empty." };
  }

  const sanitizedTechnologies = input.technologies
    .map((t) => t.trim())
    .filter(Boolean);

  const sanitizedLinks: ProjectLink[] = [];
  for (const link of input.links) {
    const label = link.label.trim();
    const href = link.href.trim();
    if (!label && !href) continue;
    if (!label || !isValidHttpUrl(href)) {
      return {
        error:
          "Each project link must have a label and a valid http(s) URL.",
      };
    }
    const kind = VALID_LINK_KINDS.has(link.kind) ? link.kind : "live";
    sanitizedLinks.push({ label, href, kind });
  }

  const supabase = await createSupabaseServerClient();

  let slugQuery = supabase.from("projects").select("id").eq("slug", slug);
  if (input.id) {
    slugQuery = slugQuery.neq("id", input.id);
  }
  const { data: existingSlug } = await slugQuery.maybeSingle();
  if (existingSlug) {
    return { error: `The slug "${slug}" is already used by another project.` };
  }

  let previousSlug: string | null = null;
  if (input.id) {
    const { data: existing } = await supabase
      .from("projects")
      .select("slug")
      .eq("id", input.id)
      .maybeSingle();

    if (!existing) {
      return { error: "Project not found." };
    }
    previousSlug = existing.slug;
  }

  let savedId = input.id;

  if (input.id) {
    const { error: updateError } = await supabase
      .from("projects")
      .update({
        title,
        slug,
        description,
        content,
        cover_media_id: input.coverMediaId || null,
        technologies: sanitizedTechnologies,
        links: sanitizedLinks,
        featured: input.featured,
        year,
        status: input.status,
      })
      .eq("id", input.id);

    if (updateError) {
      return { error: updateError.message };
    }
  } else {
    const { data: inserted, error: insertError } = await supabase
      .from("projects")
      .insert({
        title,
        slug,
        description,
        content,
        cover_media_id: input.coverMediaId || null,
        technologies: sanitizedTechnologies,
        links: sanitizedLinks,
        featured: input.featured,
        year,
        status: input.status,
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      return { error: insertError?.message ?? "Failed to create project." };
    }
    savedId = inserted.id;
  }

  revalidatePublicProjects(slug);
  if (previousSlug && previousSlug !== slug) {
    revalidatePublicProjects(previousSlug);
  }

  return { id: savedId, slug };
}

export async function deleteProjectAction(
  id: string,
): Promise<{ error?: string }> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const { data: existing } = await supabase
    .from("projects")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) {
    return { error: error.message };
  }

  revalidatePublicProjects(existing?.slug);
  return {};
}
