import { readFile } from "node:fs/promises";
import path from "node:path";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { resolveMediaUrl } from "@/lib/supabase/media";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getProjectCoverPlaceholder } from "@/lib/utils/media";
import type { Project, ProjectLink } from "@/types/content";

const PROJECTS_DIR = path.join(process.cwd(), "src", "content", "projects");

type ProjectMetadata = Omit<Project, "content">;

const FALLBACK_PROJECT_METADATA: ProjectMetadata[] = [
  {
    id: "project-01",
    title: "Material Token Studio",
    slug: "material-token-studio",
    description:
      "Placeholder case study exploring semantic Material 3 color, shape, and elevation tokens mapped cleanly to Tailwind CSS v4.",
    coverImage: getProjectCoverPlaceholder("material-token-studio"),
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Motion"],
    links: [
      { label: "Live preview", href: "https://example.com", kind: "live" },
      { label: "Source code", href: "https://github.com", kind: "repository" },
    ],
    featured: true,
    year: "2026",
    status: "published",
    createdAt: "2026-11-01T00:00:00Z",
    updatedAt: "2026-11-12T00:00:00Z",
  },
  {
    id: "project-02",
    title: "Editorial MDX Engine",
    slug: "editorial-mdx-engine",
    description:
      "Placeholder project outlining a server-rendered MDX publishing pipeline with Shiki syntax highlighting and automatic headings.",
    coverImage: getProjectCoverPlaceholder("editorial-mdx-engine"),
    technologies: ["MDX", "Shiki", "React", "TypeScript"],
    links: [
      { label: "Source code", href: "https://github.com", kind: "repository" },
      {
        label: "Documentation",
        href: "https://example.com/docs",
        kind: "documentation",
      },
    ],
    featured: true,
    year: "2026",
    status: "published",
    createdAt: "2026-09-14T00:00:00Z",
    updatedAt: "2026-10-02T00:00:00Z",
  },
  {
    id: "project-03",
    title: "Local Reading Index",
    slug: "local-reading-index",
    description:
      "Placeholder web application for organizing technical reading lists, topic tags, and long-form notes with calm typography.",
    coverImage: getProjectCoverPlaceholder("local-reading-index"),
    technologies: ["Next.js", "PostgreSQL", "TypeScript", "Lucide"],
    links: [
      { label: "Live preview", href: "https://example.com", kind: "live" },
    ],
    featured: true,
    year: "2026",
    status: "published",
    createdAt: "2026-07-20T00:00:00Z",
    updatedAt: "2026-08-18T00:00:00Z",
  },
  {
    id: "project-04",
    title: "Archive Component Kit",
    slug: "archive-component-kit",
    description:
      "Archived placeholder entry documenting early accessible UI component experiments prior to the current design system.",
    coverImage: getProjectCoverPlaceholder("archive-component-kit"),
    technologies: ["React", "CSS", "Accessibility"],
    links: [
      { label: "Source code", href: "https://github.com", kind: "repository" },
    ],
    featured: false,
    year: "2025",
    status: "archived",
    createdAt: "2025-11-10T00:00:00Z",
    updatedAt: "2026-02-04T00:00:00Z",
  },
];

interface ProjectQueryRow {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  technologies: string[] | null;
  links: ProjectLink[] | null;
  featured: boolean;
  year: string | null;
  status: "draft" | "published" | "archived";
  created_at: string;
  updated_at: string;
  cover_media: {
    file_path: string;
  } | null;
}

const PROJECT_SELECT = `
  id,
  title,
  slug,
  description,
  content,
  technologies,
  links,
  featured,
  year,
  status,
  created_at,
  updated_at,
  cover_media:media (
    file_path
  )
`;

function mapProjectRow(row: ProjectQueryRow): Project {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    content: row.content,
    coverImage: resolveMediaUrl(
      row.cover_media?.file_path,
      getProjectCoverPlaceholder(row.slug),
    ),
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    links: Array.isArray(row.links) ? row.links : [],
    featured: row.featured,
    year: row.year ?? undefined,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function readFallbackProjectContent(slug: string): Promise<string> {
  "use cache";
  const filePath = path.join(PROJECTS_DIR, `${slug}.mdx`);
  return readFile(filePath, "utf8");
}

export async function getAllProjects(): Promise<Project[]> {
  "use cache";
  if (!isSupabaseConfigured()) {
    const visible = FALLBACK_PROJECT_METADATA.filter(
      (project) => project.status !== "draft",
    );
    const projects = await Promise.all(
      visible.map(async (meta) => ({
        ...meta,
        content: await readFallbackProjectContent(meta.slug),
      })),
    );
    return projects.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .in("status", ["published", "archived"])
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch projects from Supabase:", error);
    return [];
  }

  return ((data ?? []) as unknown as ProjectQueryRow[]).map(mapProjectRow);
}

export async function getFeaturedProjects(limit = 3): Promise<Project[]> {
  "use cache";
  if (!isSupabaseConfigured()) {
    const projects = await getAllProjects();
    return projects
      .filter((project) => project.featured && project.status === "published")
      .slice(0, limit);
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("status", "published")
    .eq("featured", true)
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Failed to fetch featured projects from Supabase:", error);
    return [];
  }

  return ((data ?? []) as unknown as ProjectQueryRow[]).map(mapProjectRow);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  "use cache";
  if (!isSupabaseConfigured()) {
    const meta = FALLBACK_PROJECT_METADATA.find(
      (project) => project.slug === slug && project.status !== "draft",
    );
    if (!meta) return null;

    return {
      ...meta,
      content: await readFallbackProjectContent(meta.slug),
    };
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("slug", slug)
    .in("status", ["published", "archived"])
    .maybeSingle();

  if (error) {
    console.error(`Failed to fetch project "${slug}" from Supabase:`, error);
    return null;
  }

  if (!data) return null;
  return mapProjectRow(data as unknown as ProjectQueryRow);
}

export async function getProjectSlugs(): Promise<string[]> {
  "use cache";
  if (!isSupabaseConfigured()) {
    return FALLBACK_PROJECT_METADATA.filter(
      (project) => project.status !== "draft",
    ).map((project) => project.slug);
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("projects")
    .select("slug")
    .in("status", ["published", "archived"]);

  if (error) {
    console.error("Failed to fetch project slugs from Supabase:", error);
    return [];
  }

  return (data ?? []).map((row) => row.slug);
}
