"use client";

import { ExternalLink, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import {
  Button,
  buttonVariants,
  Card,
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  IconButton,
  Input,
} from "@/components/ui";
import { deleteProjectAction } from "@/lib/admin/project-actions";
import type { AdminProjectListItem } from "@/lib/admin/queries";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

export interface ProjectsListClientProps {
  initialProjects: AdminProjectListItem[];
}

export function ProjectsListClient({
  initialProjects,
}: ProjectsListClientProps) {
  const [projects, setProjects] =
    useState<AdminProjectListItem[]>(initialProjects);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [deleting, setDeleting] = useState<AdminProjectListItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((project) => {
      if (statusFilter !== "all" && project.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.slug.toLowerCase().includes(q) ||
        project.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, search, statusFilter]);

  const handleDelete = () => {
    if (!deleting) return;
    setDeleteError(null);

    startDelete(async () => {
      const res = await deleteProjectAction(deleting.id);
      if (res.error) {
        setDeleteError(res.error);
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== deleting.id));
      setDeleting(null);
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <Input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leadingIcon={<Search size={18} strokeWidth={1.8} />}
            containerClassName="sm:max-w-xs"
          />

          <select
            aria-label="Filter projects by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-12 rounded-sm border border-outline bg-surface px-3 type-body-medium text-on-surface outline-none focus:border-primary"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <Link
          href="/admin/projects/new"
          className={buttonVariants({ variant: "filled", size: "md" })}
        >
          <Plus size={18} strokeWidth={2} aria-hidden="true" />
          <span>New Project</span>
        </Link>
      </div>

      {filtered.length === 0 ? (
        <Card variant="outlined" shape="xl" padding="lg">
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <p className="type-title-medium text-on-surface">
              {projects.length === 0
                ? "No projects yet"
                : "No matching projects"}
            </p>
            <p className="type-body-medium mt-1 text-on-surface-variant">
              {projects.length === 0
                ? "Create your first portfolio project case study."
                : "Try adjusting your search or status filter."}
            </p>
          </div>
        </Card>
      ) : (
        <Card variant="elevated" shape="xl" padding="none">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low/70">
                  <th className="px-5 py-3.5 type-label-medium text-on-surface-variant">
                    Project
                  </th>
                  <th className="px-4 py-3.5 type-label-medium text-on-surface-variant">
                    Year
                  </th>
                  <th className="px-4 py-3.5 type-label-medium text-on-surface-variant">
                    Status
                  </th>
                  <th className="px-4 py-3.5 type-label-medium text-on-surface-variant">
                    Updated
                  </th>
                  <th className="px-5 py-3.5 text-right type-label-medium text-on-surface-variant">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {filtered.map((project) => (
                  <tr
                    key={project.id}
                    className="transition-colors hover:bg-surface-container-low/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/projects/${project.id}/edit`}
                          className="type-title-small text-on-surface hover:text-primary"
                        >
                          {project.title}
                        </Link>
                        {project.featured && (
                          <Star
                            size={14}
                            strokeWidth={2}
                            aria-label="Featured"
                            className="fill-primary text-primary"
                          />
                        )}
                      </div>
                      <p className="type-body-small text-on-surface-variant">
                        /{project.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 type-body-small text-on-surface-variant">
                      {project.year ?? "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 type-label-small capitalize",
                          project.status === "published"
                            ? "bg-primary-container text-on-primary-container"
                            : "bg-surface-container-highest text-on-surface-variant",
                        )}
                      >
                        {project.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 type-body-small whitespace-nowrap text-on-surface-variant">
                      {formatDate(project.updatedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {project.status !== "draft" && (
                          <Link
                            href={`/projects/${project.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${project.title}`}
                            className="inline-flex size-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-on-surface/[0.08] hover:text-on-surface"
                          >
                            <ExternalLink size={16} strokeWidth={1.8} />
                          </Link>
                        )}
                        <Link
                          href={`/admin/projects/${project.id}/edit`}
                          aria-label={`Edit ${project.title}`}
                          className="inline-flex size-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-on-surface/[0.08] hover:text-on-surface"
                        >
                          <Pencil size={16} strokeWidth={1.8} />
                        </Link>
                        <IconButton
                          variant="standard"
                          size="sm"
                          aria-label={`Delete ${project.title}`}
                          onClick={() => {
                            setDeleting(project);
                            setDeleteError(null);
                          }}
                          className="text-error"
                        >
                          <Trash2 size={16} strokeWidth={1.8} />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        size="sm"
      >
        <DialogHeader>
          <DialogTitle>Delete Project?</DialogTitle>
          <DialogDescription>
            Are you sure you want to permanently delete &ldquo;{deleting?.title}
            &rdquo;?
          </DialogDescription>
        </DialogHeader>
        {deleteError && (
          <DialogBody>
            <p role="alert" className="type-body-small text-error">
              {deleteError}
            </p>
          </DialogBody>
        )}
        <DialogFooter>
          <Button variant="text" onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button
            variant="filled"
            loading={isDeleting}
            onClick={handleDelete}
            className="bg-error text-on-error"
          >
            Delete
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
