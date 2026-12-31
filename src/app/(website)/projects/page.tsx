import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { ProjectsBrowser } from "@/components/projects/projects-browser";
import { siteConfig } from "@/lib/config/site";
import { getAllProjects } from "@/lib/content/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected software projects, interface systems, and technical experiments.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: `Projects | ${siteConfig.name}`,
    description:
      "Selected software projects, interface systems, and technical experiments.",
    type: "website",
  },
};

export default async function ProjectsPage() {
  const projects = await getAllProjects();

  return (
    <Container className="flex flex-col gap-10 py-12 sm:py-16">
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="type-display-medium text-on-surface">Projects</h1>
        <p className="type-body-large text-on-surface-variant">
          A collection of placeholder project case studies ready to be replaced
          with real repositories, screenshots, and write-ups.
        </p>
      </header>

      <ProjectsBrowser projects={projects} />
    </Container>
  );
}
