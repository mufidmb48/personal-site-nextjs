"use server";

import crypto from "node:crypto";
import type { AdminMediaItem } from "@/lib/admin/queries";
import { revalidateMedia } from "@/lib/admin/revalidate";
import { requireAdmin } from "@/lib/auth/admin";
import {
  MEDIA_BUCKET,
  MEDIA_FOLDERS,
  resolveMediaUrl,
} from "@/lib/supabase/media";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const VALID_FOLDERS = new Set<string>(Object.values(MEDIA_FOLDERS));

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface MediaActionResult {
  item?: AdminMediaItem;
  error?: string;
}

export async function uploadMediaAction(
  formData: FormData,
): Promise<MediaActionResult> {
  await requireAdmin("/admin/login");

  const file = formData.get("file");
  const folderRaw = String(formData.get("folder") ?? MEDIA_FOLDERS.site);
  const altText = String(formData.get("altText") ?? "").trim();

  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please select an image file to upload." };
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      error:
        "Unsupported file type. Allowed formats: JPEG, PNG, WebP, AVIF, GIF, SVG.",
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { error: "File exceeds the 10 MB Storage limit." };
  }

  const folder = VALID_FOLDERS.has(folderRaw) ? folderRaw : MEDIA_FOLDERS.site;
  const safeBase = sanitizeFileName(file.name) || "image";
  const uniquePrefix = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
  const filePath = `${folder}/${uniquePrefix}-${safeBase}`;

  const supabase = await createSupabaseServerClient();
  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(filePath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { error: `Storage upload failed: ${uploadError.message}` };
  }

  const { data: inserted, error: dbError } = await supabase
    .from("media")
    .insert({
      file_name: file.name,
      file_path: filePath,
      file_type: file.type,
      file_size: file.size,
      alt_text: altText,
    })
    .select(
      "id, file_name, file_path, file_type, file_size, alt_text, created_at",
    )
    .single();

  if (dbError || !inserted) {
    // Roll back Storage object so orphaned files are not left behind
    await supabase.storage.from(MEDIA_BUCKET).remove([filePath]);
    return {
      error: `Failed to save media metadata: ${dbError?.message ?? "Unknown error"}`,
    };
  }

  revalidateMedia();

  return {
    item: {
      id: inserted.id,
      fileName: inserted.file_name,
      filePath: inserted.file_path,
      fileType: inserted.file_type,
      fileSize: inserted.file_size,
      altText: inserted.alt_text,
      createdAt: inserted.created_at,
      url: resolveMediaUrl(inserted.file_path),
    },
  };
}

export async function updateMediaAltAction(
  id: string,
  altText: string,
): Promise<{ error?: string }> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from("media")
    .update({ alt_text: altText.trim() })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidateMedia();
  return {};
}

export async function deleteMediaAction(
  id: string,
  filePath: string,
): Promise<{ error?: string }> {
  await requireAdmin("/admin/login");
  const supabase = await createSupabaseServerClient();

  const { error: dbError } = await supabase.from("media").delete().eq("id", id);
  if (dbError) {
    return { error: `Failed to delete media record: ${dbError.message}` };
  }

  const { error: storageError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .remove([filePath]);

  if (storageError) {
    console.error("Storage removal warning after DB delete:", storageError);
  }

  revalidateMedia();
  return {};
}
