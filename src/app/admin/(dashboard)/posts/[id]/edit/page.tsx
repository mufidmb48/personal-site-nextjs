import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/post-form";
import {
  getAdminCategories,
  getAdminMedia,
  getAdminPostById,
  getAdminTags,
} from "@/lib/admin/queries";

export default async function AdminEditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [post, categories, tags, mediaItems] = await Promise.all([
    getAdminPostById(id),
    getAdminCategories(),
    getAdminTags(),
    getAdminMedia(),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <PostForm
      initialPost={post}
      categories={categories}
      tags={tags}
      mediaItems={mediaItems}
    />
  );
}
