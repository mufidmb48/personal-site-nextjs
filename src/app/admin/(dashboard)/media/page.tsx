import { MediaLibraryClient } from "@/components/admin/media-library-client";
import { getAdminMedia } from "@/lib/admin/queries";

export default async function AdminMediaPage() {
  const items = await getAdminMedia();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="type-headline-large text-on-surface">Media Library</h1>
        <p className="type-body-medium mt-1 text-on-surface-variant">
          Upload, inspect, and manage images in the Supabase{" "}
          <code className="font-mono text-primary">site-media</code> bucket.
        </p>
      </header>

      <MediaLibraryClient initialItems={items} />
    </div>
  );
}
