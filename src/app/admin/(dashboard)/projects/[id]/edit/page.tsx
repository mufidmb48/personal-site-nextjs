import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/project-form";
import { getAdminMedia, getAdminProjectById } from "@/lib/admin/queries";

export default async function AdminEditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [project, mediaItems] = await Promise.all([
    getAdminProjectById(id),
    getAdminMedia(),
  ]);

  if (!project) {
    notFound();
  }

  return <ProjectForm initialProject={project} mediaItems={mediaItems} />;
}
