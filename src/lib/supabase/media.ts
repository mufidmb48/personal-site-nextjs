import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";
import type { MediaAsset } from "@/types/content";
import type { Database } from "@/types/database";

export const MEDIA_BUCKET = "site-media";

export const MEDIA_FOLDERS = {
  postCovers: "posts/covers",
  postInline: "posts/inline",
  projectCovers: "projects/covers",
  site: "site",
} as const;

type MediaRow = Database["public"]["Tables"]["media"]["Row"];

/**
 * Resolves a stored Storage object path (e.g. `posts/covers/hero.webp`) into a
 * usable image URL. Full HTTP(S) URLs and local `/` paths are returned as-is.
 */
export function resolveMediaUrl(
  filePath: string | null | undefined,
  fallbackUrl = "",
): string {
  const trimmed = filePath?.trim();
  if (!trimmed) return fallbackUrl;

  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }

  if (!isSupabaseConfigured()) {
    return fallbackUrl;
  }

  const normalizedPath = trimmed.replace(/^\/+/, "");
  const { url } = getSupabaseEnv();
  const origin = url.replace(/\/+$/, "");

  return `${origin}/storage/v1/object/public/${MEDIA_BUCKET}/${normalizedPath}`;
}

export function mapMediaRow(row: MediaRow): MediaAsset & { url: string } {
  return {
    id: row.id,
    fileName: row.file_name,
    filePath: row.file_path,
    fileType: row.file_type,
    fileSize: row.file_size,
    altText: row.alt_text,
    createdAt: row.created_at,
    url: resolveMediaUrl(row.file_path),
  };
}
