import { Archive, ArrowUpRight, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui";
import type { Project } from "@/types/content";

export interface ProjectCardProps {
  project: Project;
  elevated?: boolean;
}

export function ProjectCard({ project, elevated = false }: ProjectCardProps) {
  const isArchived = project.status === "archived";

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Card
        variant={elevated ? "elevated" : "outlined"}
        padding="none"
        interactive
        className="h-full"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-container">
          <Image
            src={project.coverImage}
            alt={`Preview image for ${project.title}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 ease-emphasized group-hover:scale-[1.03]"
          />
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={
                isArchived
                  ? "type-label-medium inline-flex items-center gap-1 rounded-full bg-surface-container-highest px-2.5 py-0.5 text-on-surface-variant"
                  : "type-label-medium inline-flex items-center gap-1 rounded-full bg-tertiary-container px-2.5 py-0.5 text-on-tertiary-container"
              }
            >
              {isArchived ? (
                <Archive size={12} strokeWidth={2} aria-hidden="true" />
              ) : (
                <CheckCircle2 size={12} strokeWidth={2} aria-hidden="true" />
              )}
              {isArchived ? "Archived" : "Published"}
            </span>
            {project.year && (
              <span className="type-label-small text-on-surface-variant">
                {project.year}
              </span>
            )}
          </div>

          <div className="flex items-start justify-between gap-3">
            <h3 className="type-title-large text-on-surface transition-colors group-hover:text-primary">
              {project.title}
            </h3>
            <ArrowUpRight
              size={18}
              strokeWidth={1.8}
              aria-hidden="true"
              className="mt-1 shrink-0 text-on-surface-variant transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
            />
          </div>

          <p className="type-body-medium line-clamp-3 text-on-surface-variant">
            {project.description}
          </p>

          <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="type-label-small rounded-sm border border-outline-variant px-2 py-0.5 text-on-surface-variant"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </Card>
    </Link>
  );
}
