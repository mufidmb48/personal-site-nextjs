"use client";

import { ImagePlus, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
} from "@/components/ui";
import { uploadMediaAction } from "@/lib/admin/media-actions";
import type { AdminMediaItem } from "@/lib/admin/queries";
import { MEDIA_FOLDERS } from "@/lib/supabase/media";
import { cn } from "@/lib/utils/cn";

export interface MediaPickerProps {
  label?: string;
  defaultFolder?: string;
  mediaItems: AdminMediaItem[];
  selectedMediaId: string | null;
  selectedMediaUrl: string | null;
  onSelect: (media: { id: string; url: string; altText: string } | null) => void;
}

export function MediaPicker({
  label = "Cover Image",
  defaultFolder = MEDIA_FOLDERS.postCovers,
  mediaItems,
  selectedMediaId,
  selectedMediaUrl,
  onSelect,
}: MediaPickerProps) {
  const [items, setItems] = useState<AdminMediaItem[]>(mediaItems);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, startUpload] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = items.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.fileName.toLowerCase().includes(q) ||
      item.altText.toLowerCase().includes(q)
    );
  });

  const handleQuickUpload = () => {
    setUploadError(null);
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setUploadError("Select an image file first.");
      return;
    }

    const formData = new FormData();
    formData.set("file", file);
    formData.set("folder", defaultFolder);
    formData.set("altText", uploadAlt);

    startUpload(async () => {
      const result = await uploadMediaAction(formData);
      if (result.error || !result.item) {
        setUploadError(result.error ?? "Upload failed.");
        return;
      }
      setItems((prev) => [result.item!, ...prev]);
      onSelect({
        id: result.item.id,
        url: result.item.url,
        altText: result.item.altText,
      });
      setUploadAlt("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setOpen(false);
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="type-label-medium text-on-surface-variant">{label}</span>

      {selectedMediaId && selectedMediaUrl ? (
        <div className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-3">
          <div className="relative aspect-video w-full overflow-hidden rounded-md bg-surface-container-highest">
            <Image
              src={selectedMediaUrl}
              alt="Selected cover preview"
              fill
              sizes="400px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="tonal"
              size="sm"
              leadingIcon={<ImagePlus size={15} strokeWidth={1.8} />}
              onClick={() => setOpen(true)}
            >
              Change image
            </Button>
            <Button
              variant="text"
              size="sm"
              leadingIcon={<Trash2 size={15} strokeWidth={1.8} />}
              onClick={() => onSelect(null)}
              className="text-error"
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-outline bg-surface-container-low px-4 text-center text-on-surface-variant transition-colors hover:border-primary hover:text-primary"
        >
          <ImagePlus size={22} strokeWidth={1.8} aria-hidden="true" />
          <span className="type-label-large">Choose or upload cover image</span>
        </button>
      )}

      <Dialog open={open} onOpenChange={setOpen} size="lg">
        <DialogHeader>
          <DialogTitle>Select Cover Image</DialogTitle>
          <DialogDescription>
            Choose an existing image from the Media Library or upload a new one.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-5">
          {/* Quick Upload */}
          <div className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-4">
            <p className="type-label-large text-on-surface">Upload new image</p>
            {uploadError && (
              <p role="alert" className="type-body-small text-error">
                {uploadError}
              </p>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
                className="block w-full rounded-sm border border-outline bg-surface p-2 type-body-small text-on-surface file:mr-2 file:rounded-full file:border-0 file:bg-secondary-container file:px-3 file:py-1 file:type-label-small file:text-on-secondary-container"
              />
              <Input
                placeholder="Alt text (optional)"
                value={uploadAlt}
                onChange={(e) => setUploadAlt(e.target.value)}
              />
            </div>
            <div className="flex justify-end">
              <Button
                variant="tonal"
                size="sm"
                loading={isUploading}
                leadingIcon={<Upload size={15} strokeWidth={1.8} />}
                onClick={handleQuickUpload}
              >
                {isUploading ? "Uploading..." : "Upload & Select"}
              </Button>
            </div>
          </div>

          <Input
            placeholder="Filter existing media..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {filtered.length === 0 ? (
            <p className="type-body-medium py-6 text-center text-on-surface-variant">
              No media items found.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {filtered.map((item) => {
                const isSelected = item.id === selectedMediaId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect({
                        id: item.id,
                        url: item.url,
                        altText: item.altText,
                      });
                      setOpen(false);
                    }}
                    className={cn(
                      "group flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left transition-all",
                      isSelected
                        ? "border-primary ring-2 ring-primary"
                        : "border-outline-variant hover:border-primary/60",
                    )}
                  >
                    <div className="relative aspect-video w-full bg-surface-container-highest">
                      <Image
                        src={item.url}
                        alt={item.altText || item.fileName}
                        fill
                        sizes="240px"
                        className="object-cover"
                      />
                    </div>
                    <span className="type-label-small truncate px-2.5 py-2 text-on-surface">
                      {item.fileName}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="text" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
