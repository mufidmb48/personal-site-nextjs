export type ContentStatus = "draft" | "published" | "archived";

export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  status: ContentStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  category?: Category | null;
  tags?: Tag[];
}

export interface ProjectLink {
  label: string;
  href: string;
  kind: "repository" | "live" | "documentation";
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  coverImage: string;
  technologies: string[];
  links: ProjectLink[];
  featured?: boolean;
  year?: string;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  altText: string;
  createdAt: string;
}
