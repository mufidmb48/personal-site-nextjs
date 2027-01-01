"use client";

import {
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import {
  Button,
  buttonVariants,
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
import { deletePostAction } from "@/lib/admin/post-actions";
import type { AdminPostListItem } from "@/lib/admin/queries";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

const PAGE_SIZE = 10;

export interface PostsListClientProps {
  initialPosts: AdminPostListItem[];
  initialStatusFilter?: string;
}

export function PostsListClient({
  initialPosts,
  initialStatusFilter = "all",
}: PostsListClientProps) {
  const [posts, setPosts] = useState<AdminPostListItem[]>(initialPosts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(
    initialStatusFilter === "published" || initialStatusFilter === "draft"
      ? initialStatusFilter
      : "all",
  );
  const [sortBy, setSortBy] = useState<"updated" | "published" | "title">(
    "updated",
  );
  const [page, setPage] = useState(1);

  const [deleting, setDeleting] = useState<AdminPostListItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = posts.filter((post) => {
      if (statusFilter !== "all" && post.status !== statusFilter) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        (post.category?.name.toLowerCase().includes(q) ?? false)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "published") {
        const at = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
        const bt = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
        return bt - at;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [posts, search, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleDelete = () => {
    if (!deleting) return;
    setDeleteError(null);

    startDelete(async () => {
      const res = await deletePostAction(deleting.id);
      if (res.error) {
        setDeleteError(res.error);
        return;
      }
      setPosts((prev) => prev.filter((p) => p.id !== deleting.id));
      setDeleting(null);
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <Input
            placeholder="Search posts..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            leadingIcon={<Search size={18} strokeWidth={1.8} />}
            containerClassName="sm:max-w-xs"
          />

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-12 rounded-sm border border-outline bg-surface px-3 type-body-medium text-on-surface outline-none focus:border-primary"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <select
            aria-label="Sort posts"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "updated" | "published" | "title")
            }
            className="h-12 rounded-sm border border-outline bg-surface px-3 type-body-medium text-on-surface outline-none focus:border-primary"
          >
            <option value="updated">Last updated</option>
            <option value="published">Published date</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>

        <Link
          href="/admin/posts/new"
          className={buttonVariants({ variant: "filled", size: "md" })}
        >
          <Plus size={18} strokeWidth={2} aria-hidden="true" />
          <span>New Post</span>
        </Link>
      </div>

      {paginated.length === 0 ? (
        <Card variant="outlined" shape="xl" padding="lg">
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <p className="type-title-medium text-on-surface">
              {posts.length === 0 ? "No posts yet" : "No matching posts"}
            </p>
            <p className="type-body-medium mt-1 text-on-surface-variant">
              {posts.length === 0
                ? "Create your first MDX blog article to get started."
                : "Try adjusting your search or status filter."}
            </p>
          </div>
        </Card>
      ) : (
        <Card variant="elevated" shape="xl" padding="none">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low/70">
                  <th className="px-5 py-3.5 type-label-medium text-on-surface-variant">
                    Title
                  </th>
                  <th className="px-4 py-3.5 type-label-medium text-on-surface-variant">
                    Category
                  </th>
                  <th className="px-4 py-3.5 type-label-medium text-on-surface-variant">
                    Status
                  </th>
                  <th className="px-4 py-3.5 type-label-medium text-on-surface-variant">
                    Updated
                  </th>
                  <th className="px-4 py-3.5 type-label-medium text-on-surface-variant">
                    Published
                  </th>
                  <th className="px-5 py-3.5 text-right type-label-medium text-on-surface-variant">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {paginated.map((post) => (
                  <tr
                    key={post.id}
                    className="transition-colors hover:bg-surface-container-low/40"
                  >
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        className="type-title-small text-on-surface hover:text-primary"
                      >
                        {post.title}
                      </Link>
                      <p className="type-body-small text-on-surface-variant">
                        /{post.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 type-body-small text-on-surface-variant">
                      {post.category?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 type-label-small capitalize",
                          post.status === "published"
                            ? "bg-primary-container text-on-primary-container"
                            : "bg-surface-container-highest text-on-surface-variant",
                        )}
                      >
                        {post.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 type-body-small whitespace-nowrap text-on-surface-variant">
                      {formatDate(post.updatedAt)}
                    </td>
                    <td className="px-4 py-3.5 type-body-small whitespace-nowrap text-on-surface-variant">
                      {post.publishedAt ? formatDate(post.publishedAt) : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {post.status === "published" && (
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${post.title}`}
                            className="inline-flex size-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-on-surface/[0.08] hover:text-on-surface"
                          >
                            <ExternalLink size={16} strokeWidth={1.8} />
                          </Link>
                        )}
                        <Link
                          href={`/admin/posts/${post.id}/edit`}
                          aria-label={`Edit ${post.title}`}
                          className="inline-flex size-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-on-surface/[0.08] hover:text-on-surface"
                        >
                          <Pencil size={16} strokeWidth={1.8} />
                        </Link>
                        <IconButton
                          variant="standard"
                          size="sm"
                          aria-label={`Delete ${post.title}`}
                          onClick={() => {
                            setDeleting(post);
                            setDeleteError(null);
                          }}
                          className="text-error"
                        >
                          <Trash2 size={16} strokeWidth={1.8} />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-outline-variant/60 px-5 py-3">
              <p className="type-body-small text-on-surface-variant">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outlined"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outlined"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Delete Confirmation */}
      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        size="sm"
      >
        <DialogHeader>
          <DialogTitle>Delete Post?</DialogTitle>
          <DialogDescription>
            Are you sure you want to permanently delete &ldquo;{deleting?.title}
            &rdquo;? This action cannot be undone.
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
          <Button variant="text" onClick={() => setDeleting(null)}>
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
