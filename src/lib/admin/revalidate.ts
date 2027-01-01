import { revalidatePath } from "next/cache";

export function revalidatePublicPosts(slug?: string | null) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/posts");
}

export function revalidatePublicProjects(slug?: string | null) {
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/projects/${slug}`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
}

export function revalidateTaxonomy() {
  revalidatePath("/blog");
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/tags");
  revalidatePath("/admin/posts");
}

export function revalidateMedia() {
  revalidatePath("/admin");
  revalidatePath("/admin/media");
  revalidatePath("/admin/posts");
  revalidatePath("/admin/projects");
}
