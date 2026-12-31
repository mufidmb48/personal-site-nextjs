"use client";

import { FolderSearch } from "lucide-react";
import { useMemo, useState } from "react";
import { ProjectCard } from "@/components/projects/project-card";
import { Button, Chip } from "@/components/ui";
import type { Project } from "@/types/content";

export interface ProjectsBrowserProps {
  projects: Project[];
}

type StatusFilter = "all" | "published" | "archived";

export function ProjectsBrowser({ projects }: ProjectsBrowserProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedTech, setSelectedTech] = useState<string | null>(null);

  const technologies = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((project) =>
      project.technologies.forEach((tech) => set.add(tech)),
    );
    return Array.from(set).sort();
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      if (statusFilter !== "all" && project.status !== statusFilter) {
        return false;
      }
      if (selectedTech && !project.technologies.includes(selectedTech)) {
        return false;
      }
      return true;
    });
  }, [projects, statusFilter, selectedTech]);

  const resetFilters = () => {
    setStatusFilter("all");
    setSelectedTech(null);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-container-low p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="type-label-medium mr-1 text-on-surface-variant">
            Status
          </span>
          {(["all", "published", "archived"] as const).map((status) => (
            <Chip
              key={status}
              variant="filter"
              size="sm"
              selected={statusFilter === status}
              onClick={() => setStatusFilter(status)}
            >
              {status === "all"
                ? "All"
                : status === "published"
                  ? "Published"
                  : "Archived"}
            </Chip>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="type-label-medium mr-1 text-on-surface-variant">
            Stack
          </span>
          <Chip
            variant="filter"
            size="sm"
            selected={selectedTech === null}
            onClick={() => setSelectedTech(null)}
          >
            Any
          </Chip>
          {technologies.map((tech) => (
            <Chip
              key={tech}
              variant="filter"
              size="sm"
              selected={selectedTech === tech}
              onClick={() =>
                setSelectedTech((prev) => (prev === tech ? null : tech))
              }
            >
              {tech}
            </Chip>
          ))}
        </div>
      </div>

      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-outline-variant bg-surface-container-low px-6 py-16 text-center">
          <span
            aria-hidden="true"
            className="inline-flex size-12 items-center justify-center rounded-full bg-surface-container-highest text-on-surface-variant"
          >
            <FolderSearch size={24} strokeWidth={1.7} />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="type-title-large text-on-surface">
              No projects match those filters
            </h2>
            <p className="type-body-medium max-w-md text-on-surface-variant">
              Reset the status or technology filters to view all sample
              projects.
            </p>
          </div>
          <Button variant="tonal" size="sm" onClick={resetFilters}>
            Reset filters
          </Button>
        </div>
      )}
    </div>
  );
}
