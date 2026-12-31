import { readFile } from "node:fs/promises";
import path from "node:path";
import { getBlogCoverPlaceholder } from "@/lib/utils/media";
import type { Category, Post, Tag } from "@/types/content";

const POSTS_DIR = path.join(process.cwd(), "src", "content", "posts");

const CATEGORIES: Record<string, Category> = {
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

const TAGS: Record<string, Tag> = {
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

const POST_METADATA: PostMetadata[] = [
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
    category: CATEGORIES.designSystems,
    tags: [TAGS.material3, TAGS.css, TAGS.tokens],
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
    category: CATEGORIES.engineering,
    tags: [TAGS.nextjs, TAGS.react, TAGS.architecture],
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
    category: CATEGORIES.interaction,
    tags: [TAGS.motion, TAGS.accessibility, TAGS.ux],
  },
];

async function readPostContent(slug: string): Promise<string> {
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
  const publishedMeta = POST_METADATA.filter(
    (post) => post.status === "published",
  );
  const posts = await Promise.all(
    publishedMeta.map(async (meta) => ({
      ...meta,
      content: await readPostContent(meta.slug),
    })),
  );
  return sortByPublishedDate(posts);
}

export async function getLatestPosts(limit = 3): Promise<Post[]> {
  const posts = await getPublishedPosts();
  return posts.slice(0, limit);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const meta = POST_METADATA.find(
    (post) => post.slug === slug && post.status === "published",
  );
  if (!meta) return null;

  return {
    ...meta,
    content: await readPostContent(meta.slug),
  };
}

export async function getPostSlugs(): Promise<string[]> {
  return POST_METADATA.filter((post) => post.status === "published").map(
    (post) => post.slug,
  );
}

export function getAllCategories(): Category[] {
  return Object.values(CATEGORIES);
}

export function getAllTags(): Tag[] {
  return Object.values(TAGS);
}
