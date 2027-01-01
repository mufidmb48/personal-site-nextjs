import { PostForm } from "@/components/admin/post-form";
import {
  getAdminCategories,
  getAdminMedia,
  getAdminTags,
} from "@/lib/admin/queries";

export default async function AdminNewPostPage() {
  const [categories, tags, mediaItems] = await Promise.all([
    getAdminCategories(),
    getAdminTags(),
    getAdminMedia(),
  ]);

  return (
    <PostForm categories={categories} tags={tags} mediaItems={mediaItems} />
  );
}
