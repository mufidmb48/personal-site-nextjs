import { ProjectForm } from "@/components/admin/project-form";
import { getAdminMedia } from "@/lib/admin/queries";

export default async function AdminNewProjectPage() {
  const mediaItems = await getAdminMedia();

  return <ProjectForm mediaItems={mediaItems} />;
}
