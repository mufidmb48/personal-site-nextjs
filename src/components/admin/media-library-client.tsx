"use client";

import {
  Check,
  Copy,
  ImagePlus,
  Pencil,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState, useTransition } from "react";
import {
  Button,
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
import {
  deleteMediaAction,
  updateMediaAltAction,
  uploadMediaAction,
} from "@/lib/admin/media-actions";
import type { AdminMediaItem } from "@/lib/admin/queries";
import { MEDIA_FOLDERS } from "@/lib/supabase/media";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

const FOLDER_OPTIONS = [
  { value: MEDIA_FOLDERS.postCovers, label: "Post Covers (posts/covers)" },
  { value: MEDIA_FOLDERS.postInline, label: "Post Inline (posts/inline)" },
  {
    value: MEDIA_FOLDERS.projectCovers,
    label: "Project Covers (projects/covers)",
  },
  { value: MEDIA_FOLDERS.site, label: "General Site (site)" },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface MediaLibraryClientProps {
  initialItems: AdminMediaItem[];
}

export function MediaLibraryClient({ initialItems }: MediaLibraryClientProps) {
  const [items, setItems] = useState<AdminMediaItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFolder, setUploadFolder] = useState<string>(
    MEDIA_FOLDERS.postCovers,
  );
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, startUpload] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editingItem, setEditingItem] = useState<AdminMediaItem | null>(null);
  const [editAlt, setEditAlt] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingAlt, startSaveAlt] = useTransition();

  const [deletingItem, setDeletingItem] = useState<AdminMediaItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (folderFilter !== "all" && !item.filePath.startsWith(`${folderFilter}/`)) {
        return false;
      }
      if (!q) return true;
      return (
        item.fileName.toLowerCase().includes(q) ||
        item.altText.toLowerCase().includes(q) ||
        item.filePath.toLowerCase().includes(q)
      );
    });
  }, [items, search, folderFilter]);

  const handleUpload = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUploadError(null);

    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setUploadError("Please choose an image file.");
      return;
    }

    const formData = new FormData();
    formData.set("file", file);
    formData.set("folder", uploadFolder);
    formData.set("altText", uploadAlt);

    startUpload(async () => {
      const result = await uploadMediaAction(formData);
      if (result.error || !result.item) {
        setUploadError(result.error ?? "Upload failed.");
        return;
      }
      setItems((prev) => [result.item!, ...prev]);
      setUploadAlt("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setUploadOpen(false);
    });
  };

  const handleSaveAlt = () => {
    if (!editingItem) return;
    setEditError(null);

    startSaveAlt(async () => {
      const result = await updateMediaAltAction(editingItem.id, editAlt);
      if (result.error) {
        setEditError(result.error);
        return;
      }
      setItems((prev) =>
        prev.map((m) =>
          m.id === editingItem.id ? { ...m, altText: editAlt.trim() } : m,
        ),
      );
      setEditingItem(null);
    });
  };

  const handleDelete = () => {
    if (!deletingItem) return;
    setDeleteError(null);

    startDelete(async () => {
      const result = await deleteMediaAction(
        deletingItem.id,
        deletingItem.filePath,
      );
      if (result.error) {
        setDeleteError(result.error);
        return;
      }
      setItems((prev) => prev.filter((m) => m.id !== deletingItem.id));
      setDeletingItem(null);
    });
  };

  const copyValue = async (id: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            placeholder="Search by filename, alt text, or path..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leadingIcon={<Search size={18} strokeWidth={1.8} />}
            containerClassName="sm:max-w-xs"
          />

          <select
            aria-label="Filter by folder"
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value)}
            className="h-12 rounded-sm border border-outline bg-surface px-3 type-body-medium text-on-surface outline-none focus:border-primary"
          >
            <option value="all">All folders</option>
            {FOLDER_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <Button
          variant="filled"
          leadingIcon={<ImagePlus size={18} strokeWidth={1.9} />}
          onClick={() => {
            setUploadError(null);
            setUploadOpen(true);
          }}
        >
          Upload Image
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card variant="outlined" shape="xl" padding="lg">
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <p className="type-title-medium text-on-surface">
              {items.length === 0 ? "No media uploaded yet" : "No matching media"}
            </p>
            <p className="type-body-medium mt-1 max-w-md text-on-surface-variant">
              {items.length === 0
                ? "Upload your first image to the site-media bucket."
                : "Try clearing your search or selecting a different folder."}
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Card
              key={item.id}
              variant="elevated"
              shape="lg"
              padding="none"
              className="overflow-hidden"
            >
              <div className="relative aspect-video w-full bg-surface-container-highest">
                <Image
                  src={item.url}
                  alt={item.altText || item.fileName}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="min-w-0">
                  <p className="type-title-small truncate text-on-surface">
                    {item.fileName}
                  </p>
                  <p className="type-body-small truncate text-on-surface-variant">
                    {item.filePath}
                  </p>
                  <p className="type-label-small mt-1 text-on-surface-variant">
                    {item.fileType} · {formatBytes(item.fileSize)} ·{" "}
                    {formatDate(item.createdAt)}
                  </p>
                </div>

                <p className="type-body-small line-clamp-2 text-on-surface-variant">
                  {item.altText ? `Alt: ${item.altText}` : "No alt text set"}
                </p>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant/60 pt-3">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="text"
                      size="sm"
                      leadingIcon={
                        copiedId === `url-${item.id}` ? (
                          <Check size={14} strokeWidth={2} />
                        ) : (
                          <Copy size={14} strokeWidth={1.8} />
                        )
                      }
                      onClick={() => copyValue(`url-${item.id}`, item.url)}
                    >
                      {copiedId === `url-${item.id}` ? "Copied" : "URL"}
                    </Button>
                    <Button
                      variant="text"
                      size="sm"
                      onClick={() => copyValue(`path-${item.id}`, item.filePath)}
                    >
                      {copiedId === `path-${item.id}` ? "Copied" : "Path"}
                    </Button>
                  </div>

                  <div className="flex items-center gap-1">
                    <IconButton
                      variant="standard"
                      size="sm"
                      aria-label={`Edit alt text for ${item.fileName}`}
                      onClick={() => {
                        setEditingItem(item);
                        setEditAlt(item.altText);
                        setEditError(null);
                      }}
                    >
                      <Pencil size={16} strokeWidth={1.8} />
                    </IconButton>
                    <IconButton
                      variant="standard"
                      size="sm"
                      aria-label={`Delete ${item.fileName}`}
                      onClick={() => {
                        setDeletingItem(item);
                        setDeleteError(null);
                      }}
                      className="text-error"
                    >
                      <Trash2 size={16} strokeWidth={1.8} />
                    </IconButton>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen} size="md">
        <DialogHeader>
          <DialogTitle>Upload Image</DialogTitle>
          <DialogDescription>
            Images are uploaded to the site-media Storage bucket (max 10 MB).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleUpload}>
          <DialogBody className="flex flex-col gap-4">
            {uploadError && (
              <p role="alert" className="type-body-small text-error">
                {uploadError}
              </p>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="media-upload-folder"
                className="type-label-medium text-on-surface-variant"
              >
                Destination folder
              </label>
              <select
                id="media-upload-folder"
                value={uploadFolder}
                onChange={(e) => setUploadFolder(e.target.value)}
                className="h-12 rounded-sm border border-outline bg-surface px-3 type-body-medium text-on-surface outline-none focus:border-primary"
              >
                {FOLDER_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="media-upload-file"
                className="type-label-medium text-on-surface-variant"
              >
                Image file
              </label>
              <input
                id="media-upload-file"
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
                required
                className={cn(
                  "block w-full rounded-sm border border-outline bg-surface p-2.5 type-body-medium text-on-surface",
                  "file:mr-3 file:rounded-full file:border-0 file:bg-secondary-container file:px-4 file:py-1.5 file:type-label-medium file:text-on-secondary-container",
                )}
              />
            </div>

            <Input
              label="Alt text"
              placeholder="Describe the image for accessibility"
              value={uploadAlt}
              onChange={(e) => setUploadAlt(e.target.value)}
            />
          </DialogBody>
          <DialogFooter>
            <Button
              variant="text"
              onClick={() => setUploadOpen(false)}
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="filled"
              loading={isUploading}
              leadingIcon={<Upload size={16} strokeWidth={1.8} />}
            >
              {isUploading ? "Uploading..." : "Upload"}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Edit Alt Text Dialog */}
      <Dialog
        open={Boolean(editingItem)}
        onOpenChange={(open) => !open && setEditingItem(null)}
        size="sm"
      >
        <DialogHeader>
          <DialogTitle>Edit Alt Text</DialogTitle>
          <DialogDescription>
            Update accessibility alt text for {editingItem?.fileName}.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-3">
          {editError && (
            <p role="alert" className="type-body-small text-error">
              {editError}
            </p>
          )}
          <Input
            label="Alt text"
            value={editAlt}
            onChange={(e) => setEditAlt(e.target.value)}
            placeholder="Descriptive alt text"
          />
        </DialogBody>
        <DialogFooter>
          <Button variant="text" onClick={() => setEditingItem(null)}>
            Cancel
          </Button>
          <Button variant="filled" loading={isSavingAlt} onClick={handleSaveAlt}>
            Save
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => !open && setDeletingItem(null)}
        size="sm"
      >
        <DialogHeader>
          <DialogTitle>Delete Media?</DialogTitle>
          <DialogDescription>
            This permanently deletes {deletingItem?.fileName} from Supabase
            Storage and the media table. Any posts or projects referencing it
            will have their cover image cleared.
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
          <Button variant="text" onClick={() => setDeletingItem(null)}>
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
