import { readFile } from "node:fs/promises";
import path from "node:path";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { resolveMediaUrl } from "@/lib/supabase/media";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getBlogCoverPlaceholder } from "@/lib/utils/media";
import type { Category, Post, Tag } from "@/types/content";

const POSTS_DIR = path.join(process.cwd(), "src", "content", "posts");

const FALLBACK_CATEGORIES: Record<string, Category> = {
  designSystems: {
    id: "cat-design-systems",
    name: "Design Systems",
    slug: "design-systems",
    createdAt: "2026-01-10T00:00:00Z",
  },
  engineering: {
    id: "cat-engineering",
    name: "Engineering",
    slug: "engineering",
    createdAt: "2026-01-12T00:00:00Z",
  },
  interaction: {
    id: "cat-interaction",
    name: "Interaction",
    slug: "interaction",
    createdAt: "2026-01-14T00:00:00Z",
  },
};

const FALLBACK_TAGS: Record<string, Tag> = {
  material3: {
    id: "tag-material-3",
    name: "Material 3",
    slug: "material-3",
    createdAt: "2026-01-10T00:00:00Z",
  },
  css: {
    id: "tag-css",
    name: "CSS",
    slug: "css",
    createdAt: "2026-01-10T00:00:00Z",
  },
  tokens: {
    id: "tag-tokens",
    name: "Design Tokens",
    slug: "design-tokens",
    createdAt: "2026-01-10T00:00:00Z",
  },
  nextjs: {
    id: "tag-nextjs",
    name: "Next.js",
    slug: "nextjs",
    createdAt: "2026-01-12T00:00:00Z",
  },
  react: {
    id: "tag-react",
    name: "React",
    slug: "react",
    createdAt: "2026-01-12T00:00:00Z",
  },
  architecture: {
    id: "tag-architecture",
    name: "Architecture",
    slug: "architecture",
    createdAt: "2026-01-12T00:00:00Z",
  },
  motion: {
    id: "tag-motion",
    name: "Motion",
    slug: "motion",
    createdAt: "2026-01-14T00:00:00Z",
  },
  accessibility: {
    id: "tag-accessibility",
    name: "Accessibility",
    slug: "accessibility",
    createdAt: "2026-01-14T00:00:00Z",
  },
  ux: {
    id: "tag-ux",
    name: "UX",
    slug: "ux",
    createdAt: "2026-01-14T00:00:00Z",
  },
};

type PostMetadata = Omit<Post, "content">;

const FALLBACK_POST_METADATA: PostMetadata[] = [
  {
    id: "post-01",
    title: "Designing with Material 3 Semantic Tokens",
    slug: "designing-with-material-3-tokens",
    excerpt:
      "How role-based color tokens, layered tonal surfaces, and Tailwind v4 CSS variables keep light and dark interfaces coherent.",
    coverImage: getBlogCoverPlaceholder("designing-with-material-3-tokens"),
    status: "published",
    publishedAt: "2026-11-18T00:00:00Z",
    createdAt: "2026-11-15T00:00:00Z",
    updatedAt: "2026-11-18T00:00:00Z",
    category: FALLBACK_CATEGORIES.designSystems,
    tags: [
      FALLBACK_TAGS.material3,
      FALLBACK_TAGS.css,
      FALLBACK_TAGS.tokens,
    ],
  },
  {
    id: "post-02",
    title: "Notes on App Router and Server Component Boundaries",
    slug: "app-router-server-components-notes",
    excerpt:
      "Practical habits for keeping editorial pages server-rendered while isolating interactive controls and preparing clean data seams.",
    coverImage: getBlogCoverPlaceholder("app-router-server-components-notes"),
    status: "published",
    publishedAt: "2026-10-29T00:00:00Z",
    createdAt: "2026-10-26T00:00:00Z",
    updatedAt: "2026-10-29T00:00:00Z",
    category: FALLBACK_CATEGORIES.engineering,
    tags: [
      FALLBACK_TAGS.nextjs,
      FALLBACK_TAGS.react,
      FALLBACK_TAGS.architecture,
    ],
  },
  {
    id: "post-03",
    title: "Motion Principles for Calm Editorial Interfaces",
    slug: "motion-principles-for-editorial-ui",
    excerpt:
      "Using restrained spring physics, shared layout transitions, and reduced-motion safeguards so animation clarifies hierarchy.",
    coverImage: getBlogCoverPlaceholder("motion-principles-for-editorial-ui"),
    status: "published",
    publishedAt: "2026-10-08T00:00:00Z",
    createdAt: "2026-10-05T00:00:00Z",
    updatedAt: "2026-10-08T00:00:00Z",
    category: FALLBACK_CATEGORIES.interaction,
    tags: [
      FALLBACK_TAGS.motion,
      FALLBACK_TAGS.accessibility,
      FALLBACK_TAGS.ux,
    ],
  },
];

interface PostQueryRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  status: "draft" | "published";
  published_at: string | null;
  created_at: string;
  updated_at: string;
  category: {
    id: string;
    name: string;
    slug: string;
    created_at: string;
  } | null;
  cover_media: {
    file_path: string;
  } | null;
  post_tags: Array<{
    tag: {
      id: string;
      name: string;
      slug: string;
      created_at: string;
    } | null;
  }> | null;
}

const POST_SELECT = `
  id,
  title,
  slug,
  excerpt,
  content,
  status,
  published_at,
  created_at,
  updated_at,
  category:categories (
    id,
    name,
    slug,
    created_at
  ),
  cover_media:media (
    file_path
  ),
  post_tags (
    tag:tags (
      id,
      name,
      slug,
      created_at
    )
  )
`;

function mapPostRow(row: PostQueryRow): Post {
  const tags: Tag[] = (row.post_tags ?? [])
    .map((entry) => entry.tag)
    .filter((tag): tag is NonNullable<typeof tag> => tag !== null)
    .map((tag) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      createdAt: tag.created_at,
    }));

  const category: Category | null = row.category
    ? {
        id: row.category.id,
        name: row.category.name,
        slug: row.category.slug,
        createdAt: row.category.created_at,
      }
    : null;

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content ?? "",
    coverImage: resolveMediaUrl(
      row.cover_media?.file_path,
      getBlogCoverPlaceholder(row.slug),
    ),
    status: row.status,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    category,
    tags,
  };
}

async function readFallbackPostContent(slug: string): Promise<string> {
  "use cache";
  const filePath = path.join(POSTS_DIR, `${slug}.mdx`);
  return readFile(filePath, "utf8");
}

function sortByPublishedDate(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => {
    const aTime = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const bTime = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return bTime - aTime;
  });
}

export async function getPublishedPosts(): Promise<Post[]> {
  "use cache";
  if (!isSupabaseConfigured()) {
    const publishedMeta = FALLBACK_POST_METADATA.filter(
      (post) => post.status === "published",
    );
    const posts = await Promise.all(
      publishedMeta.map(async (meta) => ({
        ...meta,
        content: await readFallbackPostContent(meta.slug),
      })),
    );
    return sortByPublishedDate(posts);
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("Failed to fetch published posts from Supabase:", error);
    return [];
  }

  return ((data ?? []) as unknown as PostQueryRow[]).map(mapPostRow);
}

export async function getLatestPosts(limit = 3): Promise<Post[]> {
  "use cache";
  if (!isSupabaseConfigured()) {
    const posts = await getPublishedPosts();
    return posts.slice(0, limit);
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);

  if (error) {
    console.error("Failed to fetch latest posts from Supabase:", error);
    return [];
  }

  return ((data ?? []) as unknown as PostQueryRow[]).map(mapPostRow);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  "use cache";
  if (!isSupabaseConfigured()) {
    const meta = FALLBACK_POST_METADATA.find(
      (post) => post.slug === slug && post.status === "published",
    );
    if (!meta) return null;

    return {
      ...meta,
      content: await readFallbackPostContent(meta.slug),
    };
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error(`Failed to fetch post "${slug}" from Supabase:`, error);
    return null;
  }

  if (!data) return null;
  return mapPostRow(data as unknown as PostQueryRow);
}

export async function getPostSlugs(): Promise<string[]> {
  "use cache";
  if (!isSupabaseConfigured()) {
    return FALLBACK_POST_METADATA.filter(
      (post) => post.status === "published",
    ).map((post) => post.slug);
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("posts")
    .select("slug")
    .eq("status", "published");

  if (error) {
    console.error("Failed to fetch post slugs from Supabase:", error);
    return [];
  }

  return (data ?? []).map((row) => row.slug);
}

export async function getAllCategories(): Promise<Category[]> {
  "use cache";
  if (!isSupabaseConfigured()) {
    return Object.values(FALLBACK_CATEGORIES);
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, created_at")
    .order("name", { ascending: true });

  if (error) {
    console.error("Failed to fetch categories from Supabase:", error);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    createdAt: row.created_at,
  }));
}

export async function getAllTags(): Promise<Tag[]> {
  "use cache";
  if (!isSupabaseConfigured()) {
    return Object.values(FALLBACK_TAGS);
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("tags")
    .select("id, name, slug, created_at")
    .order("name", { ascending: true });

  if (error) {
    console.error("Failed to fetch tags from Supabase:", error);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    createdAt: row.created_at,
  }));
}
