import { ProjectsListClient } from "@/components/admin/projects-list-client";
import { getAdminProjects } from "@/lib/admin/queries";

export default async function AdminProjectsPage() {
  const projects = await getAdminProjects();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="type-headline-large text-on-surface">Projects</h1>
        <p className="type-body-medium mt-1 text-on-surface-variant">
          Manage portfolio case studies, technologies, and external links.
        </p>
      </header>

      <ProjectsListClient initialProjects={projects} />
    </div>
  );
}
