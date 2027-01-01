import { requireAdmin } from "@/lib/auth/admin";
import { resolveMediaUrl } from "@/lib/supabase/media";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { MediaAsset, ProjectLink } from "@/types/content";

export interface DashboardStats {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalProjects: number;
  publishedProjects: number;
  totalMedia: number;
}

export interface RecentContentItem {
  id: string;
  kind: "post" | "project";
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
  updatedAt: string;
}

export interface AdminPostListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: "draft" | "published";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  category: { id: string; name: string; slug: string } | null;
}

export interface AdminPostDetail {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverMediaId: string | null;
  coverMediaUrl: string | null;
  categoryId: string | null;
  tagIds: string[];
  status: "draft" | "published";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminProjectListItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  technologies: string[];
  featured: boolean;
  year: string | null;
  status: "draft" | "published" | "archived";
  createdAt: string;
  updatedAt: string;
}

export interface AdminProjectDetail {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  coverMediaId: string | null;
  coverMediaUrl: string | null;
  technologies: string[];
  links: ProjectLink[];
  featured: boolean;
  year: string | null;
  status: "draft" | "published" | "archived";
  createdAt: string;
  updatedAt: string;
}

export interface AdminMediaItem extends MediaAsset {
  url: string;
}

export interface AdminTaxonomyItem {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  postCount: number;
}

export async function getDashboardData(): Promise<{
  stats: DashboardStats;
  recent: RecentContentItem[];
}> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const [
    totalPostsRes,
    publishedPostsRes,
    draftPostsRes,
    totalProjectsRes,
    publishedProjectsRes,
    totalMediaRes,
    recentPostsRes,
    recentProjectsRes,
  ] = await Promise.all([
    supabase.from("posts").select("*", { count: "exact", head: true }),
    supabase
      .from("posts")
      .select("*", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("posts")
      .select("*", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase.from("projects").select("*", { count: "exact", head: true }),
    supabase
      .from("projects")
      .select("*", { count: "exact", head: true })
      .eq("status", "published"),
    supabase.from("media").select("*", { count: "exact", head: true }),
    supabase
      .from("posts")
      .select("id, title, slug, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(5),
    supabase
      .from("projects")
      .select("id, title, slug, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(5),
  ]);

  const recentPosts: RecentContentItem[] = (recentPostsRes.data ?? []).map(
    (p) => ({
      id: p.id,
      kind: "post",
      title: p.title,
      slug: p.slug,
      status: p.status,
      updatedAt: p.updated_at,
    }),
  );

  const recentProjects: RecentContentItem[] = (
    recentProjectsRes.data ?? []
  ).map((p) => ({
    id: p.id,
    kind: "project",
    title: p.title,
    slug: p.slug,
    status: p.status,
    updatedAt: p.updated_at,
  }));

  const recent = [...recentPosts, ...recentProjects]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    .slice(0, 8);

  return {
    stats: {
      totalPosts: totalPostsRes.count ?? 0,
      publishedPosts: publishedPostsRes.count ?? 0,
      draftPosts: draftPostsRes.count ?? 0,
      totalProjects: totalProjectsRes.count ?? 0,
      publishedProjects: publishedProjectsRes.count ?? 0,
      totalMedia: totalMediaRes.count ?? 0,
    },
    recent,
  };
}

export async function getAdminPosts(): Promise<AdminPostListItem[]> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("posts")
    .select(
      "id, title, slug, excerpt, status, published_at, created_at, updated_at, category:categories(id, name, slug)",
    )
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Failed to load admin posts:", error);
    return [];
  }

  return (data ?? []).map((row) => {
    const cat = row.category as unknown as {
      id: string;
      name: string;
      slug: string;
    } | null;

    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      excerpt: row.excerpt,
      status: row.status,
      publishedAt: row.published_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      category: cat,
    };
  });
}

export async function getAdminPostById(
  id: string,
): Promise<AdminPostDetail | null> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("posts")
    .select(
      "id, title, slug, excerpt, content, cover_media_id, category_id, status, published_at, created_at, updated_at, cover_media:media(file_path), post_tags(tag_id)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;

  const coverMedia = data.cover_media as unknown as {
    file_path: string;
  } | null;
  const postTags = (data.post_tags ?? []) as unknown as Array<{
    tag_id: string;
  }>;

  return {
    id: data.id,
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt,
    content: data.content,
    coverMediaId: data.cover_media_id,
    coverMediaUrl: coverMedia?.file_path
      ? resolveMediaUrl(coverMedia.file_path)
      : null,
    categoryId: data.category_id,
    tagIds: postTags.map((t) => t.tag_id),
    status: data.status,
    publishedAt: data.published_at,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function getAdminProjects(): Promise<AdminProjectListItem[]> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, title, slug, description, technologies, featured, year, status, created_at, updated_at",
    )
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Failed to load admin projects:", error);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    featured: row.featured,
    year: row.year,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export async function getAdminProjectById(
  id: string,
): Promise<AdminProjectDetail | null> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, title, slug, description, content, cover_media_id, technologies, links, featured, year, status, created_at, updated_at, cover_media:media(file_path)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;

  const coverMedia = data.cover_media as unknown as {
    file_path: string;
  } | null;

  return {
    id: data.id,
    title: data.title,
    slug: data.slug,
    description: data.description,
    content: data.content,
    coverMediaId: data.cover_media_id,
    coverMediaUrl: coverMedia?.file_path
      ? resolveMediaUrl(coverMedia.file_path)
      : null,
    technologies: Array.isArray(data.technologies) ? data.technologies : [],
    links: Array.isArray(data.links) ? (data.links as ProjectLink[]) : [],
    featured: data.featured,
    year: data.year,
    status: data.status,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function getAdminMedia(): Promise<AdminMediaItem[]> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("media")
    .select("id, file_name, file_path, file_type, file_size, alt_text, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load media:", error);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    fileName: row.file_name,
    filePath: row.file_path,
    fileType: row.file_type,
    fileSize: row.file_size,
    altText: row.alt_text,
    createdAt: row.created_at,
    url: resolveMediaUrl(row.file_path),
  }));
}

export async function getAdminCategories(): Promise<AdminTaxonomyItem[]> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, created_at, posts(count)")
    .order("name", { ascending: true });

  if (error) {
    console.error("Failed to load categories:", error);
    return [];
  }

  return (data ?? []).map((row) => {
    const countArr = row.posts as unknown as Array<{ count: number }> | null;
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      createdAt: row.created_at,
      postCount: countArr?.[0]?.count ?? 0,
    };
  });
}

export async function getAdminTags(): Promise<AdminTaxonomyItem[]> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("tags")
    .select("id, name, slug, created_at, post_tags(count)")
    .order("name", { ascending: true });

  if (error) {
    console.error("Failed to load tags:", error);
    return [];
  }

  return (data ?? []).map((row) => {
    const countArr = row.post_tags as unknown as Array<{ count: number }> | null;
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      createdAt: row.created_at,
      postCount: countArr?.[0]?.count ?? 0,
    };
  });
}
