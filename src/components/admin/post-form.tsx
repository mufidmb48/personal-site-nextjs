"use client";

import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Save,
  Send,
  Trash2,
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
  Chip,
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
} from "@/components/ui";
import { deletePostAction, savePostAction } from "@/lib/admin/post-actions";
import type {
  AdminMediaItem,
  AdminPostDetail,
  AdminTaxonomyItem,
} from "@/lib/admin/queries";
import { slugify } from "@/lib/admin/slug";
import { MEDIA_FOLDERS } from "@/lib/supabase/media";
import { formatDate } from "@/lib/utils/format";

export interface PostFormProps {
  initialPost?: AdminPostDetail | null;
  categories: AdminTaxonomyItem[];
  tags: AdminTaxonomyItem[];
  mediaItems: AdminMediaItem[];
}

export function PostForm({
  initialPost,
  categories,
  tags,
  mediaItems,
}: PostFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialPost);

  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [slug, setSlug] = useState(initialPost?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialPost));
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt ?? "");
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [categoryId, setCategoryId] = useState<string>(
    initialPost?.categoryId ?? "",
  );
  const [tagIds, setTagIds] = useState<string[]>(initialPost?.tagIds ?? []);
  const [coverMediaId, setCoverMediaId] = useState<string | null>(
    initialPost?.coverMediaId ?? null,
  );
  const [coverMediaUrl, setCoverMediaUrl] = useState<string | null>(
    initialPost?.coverMediaUrl ?? null,
  );
  const [status, setStatus] = useState<"draft" | "published">(
    initialPost?.status ?? "draft",
  );
  const [publishedAt, setPublishedAt] = useState<string | null>(
    initialPost?.publishedAt ?? null,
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

  const toggleTag = (id: string) => {
    setIsDirty(true);
    setTagIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const submitWithStatus = (targetStatus: "draft" | "published") => {
    setError(null);
    setSuccessMsg(null);

    startSave(async () => {
      const res = await savePostAction({
        id: initialPost?.id,
        title,
        slug,
        excerpt,
        content,
        categoryId: categoryId || null,
        tagIds,
        coverMediaId,
        status: targetStatus,
      });

      if (res.error) {
        setError(res.error);
        return;
      }

      setStatus(targetStatus);
      if (res.slug) setSlug(res.slug);
      if (res.publishedAt !== undefined) setPublishedAt(res.publishedAt);
      setIsDirty(false);
      setSuccessMsg(
        targetStatus === "published"
          ? "Article published and live cache updated."
          : "Draft saved.",
      );

      if (!isEditing && res.id) {
        router.replace(`/admin/posts/${res.id}/edit`);
      } else {
        router.refresh();
      }
    });
  };

  const handleDelete = () => {
    if (!initialPost) return;
    startDelete(async () => {
      const res = await deletePostAction(initialPost.id);
      if (res.error) {
        setError(res.error);
        setDeleteOpen(false);
        return;
      }
      setIsDirty(false);
      router.push("/admin/posts");
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/posts"
            className="inline-flex size-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
            aria-label="Back to posts"
          >
            <ArrowLeft size={20} strokeWidth={1.8} />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="type-headline-medium text-on-surface">
                {isEditing ? "Edit Post" : "New Post"}
              </h1>
              <span className="type-label-small rounded-full bg-secondary-container px-2.5 py-0.5 capitalize text-on-secondary-container">
                {status}
              </span>
            </div>
            {publishedAt && (
              <p className="type-body-small text-on-surface-variant">
                Published {formatDate(publishedAt)}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEditing && status === "published" && (
            <Link
              href={`/blog/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-outline px-4 type-label-large text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <span>View Live</span>
              <ExternalLink size={15} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          )}

          {status === "published" ? (
            <>
              <Button
                variant="outlined"
                loading={isSaving}
                onClick={() => submitWithStatus("draft")}
              >
                Unpublish to Draft
              </Button>
              <Button
                variant="filled"
                loading={isSaving}
                leadingIcon={<Save size={17} strokeWidth={1.9} />}
                onClick={() => submitWithStatus("published")}
              >
                Update Published
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="tonal"
                loading={isSaving}
                leadingIcon={<Save size={17} strokeWidth={1.9} />}
                onClick={() => submitWithStatus("draft")}
              >
                Save Draft
              </Button>
              <Button
                variant="filled"
                loading={isSaving}
                leadingIcon={<Send size={17} strokeWidth={1.9} />}
                onClick={() => submitWithStatus("published")}
              >
                Publish
              </Button>
            </>
          )}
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
        {/* Primary Editor Column */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          <Card variant="elevated" shape="xl" padding="lg">
            <CardContent className="flex flex-col gap-5">
              <Input
                label="Title"
                placeholder="Designing with Material 3 Semantic Tokens"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                required
              />

              <Input
                label="Slug"
                placeholder="designing-with-material-3-tokens"
                supportingText="URL path: /blog/<slug>"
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
                  htmlFor="post-excerpt"
                  className="type-label-medium text-on-surface-variant"
                >
                  Excerpt
                </label>
                <textarea
                  id="post-excerpt"
                  rows={3}
                  value={excerpt}
                  onChange={(e) => {
                    setIsDirty(true);
                    setExcerpt(e.target.value);
                  }}
                  placeholder="Short summary shown on article cards and metadata..."
                  className="w-full rounded-sm border border-outline bg-transparent p-3 type-body-medium text-on-surface outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <MdxEditor
                value={content}
                onChange={(val) => {
                  setIsDirty(true);
                  setContent(val);
                }}
                mediaItems={mediaItems}
                onSaveShortcut={() => submitWithStatus(status)}
              />
            </CardContent>
          </Card>
        </div>

        {/* Metadata Sidebar */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          <Card variant="outlined" shape="xl" padding="lg">
            <CardContent className="flex flex-col gap-5">
              <MediaPicker
                label="Cover Image"
                defaultFolder={MEDIA_FOLDERS.postCovers}
                mediaItems={mediaItems}
                selectedMediaId={coverMediaId}
                selectedMediaUrl={coverMediaUrl}
                onSelect={(media) => {
                  setIsDirty(true);
                  setCoverMediaId(media?.id ?? null);
                  setCoverMediaUrl(media?.url ?? null);
                }}
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="post-category"
                  className="type-label-medium text-on-surface-variant"
                >
                  Category
                </label>
                <select
                  id="post-category"
                  value={categoryId}
                  onChange={(e) => {
                    setIsDirty(true);
                    setCategoryId(e.target.value);
                  }}
                  className="h-12 rounded-sm border border-outline bg-surface px-3 type-body-medium text-on-surface outline-none focus:border-primary"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <span className="type-label-medium text-on-surface-variant">
                  Tags
                </span>
                {tags.length === 0 ? (
                  <p className="type-body-small text-on-surface-variant">
                    No tags created yet.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => {
                      const selected = tagIds.includes(tag.id);
                      return (
                        <Chip
                          key={tag.id}
                          variant="filter"
                          selected={selected}
                          onClick={() => toggleTag(tag.id)}
                        >
                          {tag.name}
                        </Chip>
                      );
                    })}
                  </div>
                )}
              </div>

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
                    Delete Post
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen} size="sm">
        <DialogHeader>
          <DialogTitle>Delete Post?</DialogTitle>
          <DialogDescription>
            Are you sure you want to permanently delete &ldquo;{title}&rdquo;?
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <p className="type-body-small text-on-surface-variant">
            This removes the article and its tag links from Supabase.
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
