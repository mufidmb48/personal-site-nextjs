"use client";

import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { MdxEditor } from "@/components/admin/mdx-editor";
import { MediaPicker } from "@/components/admin/media-picker";
import {
  Button,
  Card,
  CardContent,
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  IconButton,
  Input,
} from "@/components/ui";
import {
  deleteProjectAction,
  saveProjectAction,
} from "@/lib/admin/project-actions";
import type { AdminMediaItem, AdminProjectDetail } from "@/lib/admin/queries";
import { slugify } from "@/lib/admin/slug";
import { MEDIA_FOLDERS } from "@/lib/supabase/media";
import type { ProjectLink } from "@/types/content";

export interface ProjectFormProps {
  initialProject?: AdminProjectDetail | null;
  mediaItems: AdminMediaItem[];
}

export function ProjectForm({ initialProject, mediaItems }: ProjectFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProject);

  const [title, setTitle] = useState(initialProject?.title ?? "");
  const [slug, setSlug] = useState(initialProject?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialProject));
  const [description, setDescription] = useState(
    initialProject?.description ?? "",
  );
  const [content, setContent] = useState(initialProject?.content ?? "");
  const [coverMediaId, setCoverMediaId] = useState<string | null>(
    initialProject?.coverMediaId ?? null,
  );
  const [coverMediaUrl, setCoverMediaUrl] = useState<string | null>(
    initialProject?.coverMediaUrl ?? null,
  );
  const [technologiesText, setTechnologiesText] = useState(
    (initialProject?.technologies ?? []).join(", "),
  );
  const [links, setLinks] = useState<ProjectLink[]>(
    initialProject?.links ?? [],
  );
  const [featured, setFeatured] = useState(initialProject?.featured ?? false);
  const [year, setYear] = useState(initialProject?.year ?? "");
  const [status, setStatus] = useState<"draft" | "published" | "archived">(
    initialProject?.status ?? "draft",
  );

  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSaving, startSave] = useTransition();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, startDelete] = useTransition();

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    setIsDirty(true);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  };

  const addLinkRow = () => {
    setIsDirty(true);
    setLinks((prev) => [
      ...prev,
      { label: "", href: "", kind: "live" },
    ]);
  };

  const updateLinkRow = (
    index: number,
    patch: Partial<ProjectLink>,
  ) => {
    setIsDirty(true);
    setLinks((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row)),
    );
  };

  const removeLinkRow = (index: number) => {
    setIsDirty(true);
    setLinks((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = (targetStatus = status) => {
    setError(null);
    setSuccessMsg(null);

    const technologies = technologiesText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    startSave(async () => {
      const res = await saveProjectAction({
        id: initialProject?.id,
        title,
        slug,
        description,
        content,
        coverMediaId,
        technologies,
        links,
        featured,
        year: year || null,
        status: targetStatus,
      });

      if (res.error) {
        setError(res.error);
        return;
      }

      setStatus(targetStatus);
      if (res.slug) setSlug(res.slug);
      setIsDirty(false);
      setSuccessMsg("Project saved and public cache updated.");

      if (!isEditing && res.id) {
        router.replace(`/admin/projects/${res.id}/edit`);
      } else {
        router.refresh();
      }
    });
  };

  const handleDelete = () => {
    if (!initialProject) return;
    startDelete(async () => {
      const res = await deleteProjectAction(initialProject.id);
      if (res.error) {
        setError(res.error);
        setDeleteOpen(false);
        return;
      }
      setIsDirty(false);
      router.push("/admin/projects");
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/projects"
            className="inline-flex size-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
            aria-label="Back to projects"
          >
            <ArrowLeft size={20} strokeWidth={1.8} />
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="type-headline-medium text-on-surface">
              {isEditing ? "Edit Project" : "New Project"}
            </h1>
            <span className="type-label-small rounded-full bg-secondary-container px-2.5 py-0.5 capitalize text-on-secondary-container">
              {status}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEditing && status !== "draft" && (
            <Link
              href={`/projects/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-outline px-4 type-label-large text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <span>View Live</span>
              <ExternalLink size={15} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          )}

          <Button
            variant="filled"
            loading={isSaving}
            leadingIcon={<Save size={17} strokeWidth={1.9} />}
            onClick={() => handleSave(status)}
          >
            {isSaving ? "Saving..." : "Save Project"}
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-error/40 bg-error-container px-4 py-3 text-on-error-container"
        >
          <AlertCircle size={18} strokeWidth={2} className="mt-0.5 shrink-0 text-error" />
          <p className="type-body-medium">{error}</p>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-primary/30 bg-primary-container px-4 py-3 text-on-primary-container"
        >
          <CheckCircle2 size={18} strokeWidth={2} className="mt-0.5 shrink-0" />
          <p className="type-body-medium">{successMsg}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-8">
          <Card variant="elevated" shape="xl" padding="lg">
            <CardContent className="flex flex-col gap-5">
              <Input
                label="Title"
                placeholder="Material Token Studio"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                required
              />

              <Input
                label="Slug"
                placeholder="material-token-studio"
                supportingText="URL path: /projects/<slug>"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setIsDirty(true);
                  setSlug(e.target.value);
                }}
                required
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="project-description"
                  className="type-label-medium text-on-surface-variant"
                >
                  Description
                </label>
                <textarea
                  id="project-description"
                  rows={3}
                  value={description}
                  onChange={(e) => {
                    setIsDirty(true);
                    setDescription(e.target.value);
                  }}
                  placeholder="Concise summary of the project..."
                  className="w-full rounded-sm border border-outline bg-transparent p-3 type-body-medium text-on-surface outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <MdxEditor
                label="Case Study MDX"
                value={content}
                onChange={(val) => {
                  setIsDirty(true);
                  setContent(val);
                }}
                mediaItems={mediaItems}
                onSaveShortcut={() => handleSave(status)}
              />
            </CardContent>
          </Card>

          {/* External Links */}
          <Card variant="outlined" shape="xl" padding="lg">
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="type-title-medium text-on-surface">
                    External Links
                  </h2>
                  <p className="type-body-small text-on-surface-variant">
                    Repository, live demo, or documentation links.
                  </p>
                </div>
                <Button
                  variant="tonal"
                  size="sm"
                  leadingIcon={<Plus size={15} strokeWidth={2} />}
                  onClick={addLinkRow}
                >
                  Add Link
                </Button>
              </div>

              {links.length === 0 ? (
                <p className="type-body-small text-on-surface-variant">
                  No external links added.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {links.map((link, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 gap-2 rounded-lg border border-outline-variant p-3 sm:grid-cols-12 sm:items-center"
                    >
                      <input
                        type="text"
                        placeholder="Label (e.g. GitHub)"
                        value={link.label}
                        onChange={(e) =>
                          updateLinkRow(index, { label: e.target.value })
                        }
                        className="h-10 rounded-sm border border-outline bg-transparent px-3 type-body-medium text-on-surface sm:col-span-3"
                      />
                      <input
                        type="url"
                        placeholder="https://..."
                        value={link.href}
                        onChange={(e) =>
                          updateLinkRow(index, { href: e.target.value })
                        }
                        className="h-10 rounded-sm border border-outline bg-transparent px-3 type-body-medium text-on-surface sm:col-span-5"
                      />
                      <select
                        aria-label="Link type"
                        value={link.kind}
                        onChange={(e) =>
                          updateLinkRow(index, {
                            kind: e.target.value as ProjectLink["kind"],
                          })
                        }
                        className="h-10 rounded-sm border border-outline bg-surface px-2.5 type-body-small text-on-surface sm:col-span-3"
                      >
                        <option value="live">Live</option>
                        <option value="repository">Repository</option>
                        <option value="documentation">Documentation</option>
                      </select>
                      <div className="flex justify-end sm:col-span-1">
                        <IconButton
                          variant="standard"
                          size="sm"
                          aria-label="Remove link"
                          onClick={() => removeLinkRow(index)}
                          className="text-error"
                        >
                          <X size={16} strokeWidth={1.8} />
                        </IconButton>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Metadata Sidebar */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          <Card variant="outlined" shape="xl" padding="lg">
            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="project-status"
                  className="type-label-medium text-on-surface-variant"
                >
                  Status
                </label>
                <select
                  id="project-status"
                  value={status}
                  onChange={(e) => {
                    setIsDirty(true);
                    setStatus(
                      e.target.value as "draft" | "published" | "archived",
                    );
                  }}
                  className="h-12 rounded-sm border border-outline bg-surface px-3 type-body-medium text-on-surface outline-none focus:border-primary"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-outline-variant px-3.5 py-3">
                <div>
                  <span className="type-label-large block text-on-surface">
                    Featured Project
                  </span>
                  <span className="type-body-small text-on-surface-variant">
                    Show on the home page
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => {
                    setIsDirty(true);
                    setFeatured(e.target.checked);
                  }}
                  className="size-4 accent-primary"
                />
              </label>

              <Input
                label="Year"
                placeholder="2026"
                value={year}
                onChange={(e) => {
                  setIsDirty(true);
                  setYear(e.target.value);
                }}
              />

              <Input
                label="Technologies"
                placeholder="Next.js, TypeScript, Tailwind CSS"
                supportingText="Comma-separated list"
                value={technologiesText}
                onChange={(e) => {
                  setIsDirty(true);
                  setTechnologiesText(e.target.value);
                }}
              />

              <MediaPicker
                label="Cover Image"
                defaultFolder={MEDIA_FOLDERS.projectCovers}
                mediaItems={mediaItems}
                selectedMediaId={coverMediaId}
                selectedMediaUrl={coverMediaUrl}
                onSelect={(media) => {
                  setIsDirty(true);
                  setCoverMediaId(media?.id ?? null);
                  setCoverMediaUrl(media?.url ?? null);
                }}
              />

              {isEditing && (
                <div className="border-t border-outline-variant/60 pt-4">
                  <Button
                    variant="text"
                    size="sm"
                    fullWidth
                    leadingIcon={<Trash2 size={16} strokeWidth={1.8} />}
                    onClick={() => setDeleteOpen(true)}
                    className="text-error"
                  >
                    Delete Project
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen} size="sm">
        <DialogHeader>
          <DialogTitle>Delete Project?</DialogTitle>
          <DialogDescription>
            Are you sure you want to permanently delete &ldquo;{title}&rdquo;?
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <p className="type-body-small text-on-surface-variant">
            This removes the project from Supabase.
          </p>
        </DialogBody>
        <DialogFooter>
          <Button variant="text" onClick={() => setDeleteOpen(false)}>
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
