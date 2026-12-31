import { readFile } from "node:fs/promises";
import path from "node:path";
import { getProjectCoverPlaceholder } from "@/lib/utils/media";
import type { Project } from "@/types/content";

const PROJECTS_DIR = path.join(process.cwd(), "src", "content", "projects");

type ProjectMetadata = Omit<Project, "content">;

const PROJECT_METADATA: ProjectMetadata[] = [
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

async function readProjectContent(slug: string): Promise<string> {
  "use cache";
  const filePath = path.join(PROJECTS_DIR, `${slug}.mdx`);
  return readFile(filePath, "utf8");
}

export async function getAllProjects(): Promise<Project[]> {
  const visible = PROJECT_METADATA.filter(
    (project) => project.status !== "draft",
  );
  const projects = await Promise.all(
    visible.map(async (meta) => ({
      ...meta,
      content: await readProjectContent(meta.slug),
    })),
  );
  return projects.sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export async function getFeaturedProjects(limit = 3): Promise<Project[]> {
  const projects = await getAllProjects();
  return projects
    .filter((project) => project.featured && project.status === "published")
    .slice(0, limit);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const meta = PROJECT_METADATA.find(
    (project) => project.slug === slug && project.status !== "draft",
  );
  if (!meta) return null;

  return {
    ...meta,
    content: await readProjectContent(meta.slug),
  };
}

export async function getProjectSlugs(): Promise<string[]> {
  return PROJECT_METADATA.filter((project) => project.status !== "draft").map(
    (project) => project.slug,
  );
}
