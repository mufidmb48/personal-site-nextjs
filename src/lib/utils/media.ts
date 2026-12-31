/**
 * Deterministic placeholder image helpers backed by Lorem Picsum.
 * Keep image URLs stored in content/database records so uploaded Supabase
 * Storage assets can replace placeholders without changing page components.
 */

const PICSUM_ORIGIN = "https://picsum.photos";

function normalizeSeed(seed: string): string {
  return seed
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getPlaceholderImage(
  seed: string,
  width = 1200,
  height = 800,
): string {
  const safeSeed = normalizeSeed(seed) || "default";
  return `${PICSUM_ORIGIN}/seed/${encodeURIComponent(safeSeed)}/${width}/${height}`;
}

export function getBlogCoverPlaceholder(slug: string): string {
  return getPlaceholderImage(`blog-${slug}`, 1200, 800);
}

export function getProjectCoverPlaceholder(slug: string): string {
  return getPlaceholderImage(`project-${slug}`, 1200, 800);
}

export function getProfilePlaceholder(size = 600): string {
  return getPlaceholderImage("profile", size, size);
}
