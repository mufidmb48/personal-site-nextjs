import { PostsListClient } from "@/components/admin/posts-list-client";
import { getAdminPosts } from "@/lib/admin/queries";

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [{ status }, posts] = await Promise.all([
    searchParams,
    getAdminPosts(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="type-headline-large text-on-surface">Posts</h1>
        <p className="type-body-medium mt-1 text-on-surface-variant">
          Create, edit, preview, and publish MDX articles.
        </p>
      </header>

      <PostsListClient initialPosts={posts} initialStatusFilter={status} />
    </div>
  );
}
