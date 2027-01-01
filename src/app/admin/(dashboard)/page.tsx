import {
  FileCheck2,
  FilePenLine,
  FolderGit2,
  FolderTree,
  Images,
  NotebookText,
  Plus,
  Tag,
} from "lucide-react";
import Link from "next/link";
import {
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { getDashboardData } from "@/lib/admin/queries";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

export default async function AdminDashboardPage() {
  const { stats, recent } = await getDashboardData();

  const statCards = [
    {
      label: "Total Posts",
      value: stats.totalPosts,
      sub: `${stats.publishedPosts} published · ${stats.draftPosts} drafts`,
      Icon: NotebookText,
      href: "/admin/posts",
    },
    {
      label: "Published Posts",
      value: stats.publishedPosts,
      sub: "Live on /blog",
      Icon: FileCheck2,
      href: "/admin/posts?status=published",
    },
    {
      label: "Draft Posts",
      value: stats.draftPosts,
      sub: "Unpublished",
      Icon: FilePenLine,
      href: "/admin/posts?status=draft",
    },
    {
      label: "Total Projects",
      value: stats.totalProjects,
      sub: `${stats.publishedProjects} published`,
      Icon: FolderGit2,
      href: "/admin/projects",
    },
    {
      label: "Published Projects",
      value: stats.publishedProjects,
      sub: "Live on /projects",
      Icon: FolderGit2,
      href: "/admin/projects",
    },
    {
      label: "Media Files",
      value: stats.totalMedia,
      sub: "Stored in site-media",
      Icon: Images,
      href: "/admin/media",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="type-headline-large text-on-surface">Dashboard</h1>
          <p className="type-body-medium mt-1 text-on-surface-variant">
            Overview of your Supabase-backed articles, projects, and media.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/posts/new"
            className={buttonVariants({ variant: "filled", size: "md" })}
          >
            <Plus size={18} strokeWidth={2} aria-hidden="true" />
            <span>New Post</span>
          </Link>
          <Link
            href="/admin/projects/new"
            className={buttonVariants({ variant: "tonal", size: "md" })}
          >
            <Plus size={18} strokeWidth={2} aria-hidden="true" />
            <span>New Project</span>
          </Link>
        </div>
      </header>

      {/* Statistics */}
      <section aria-label="Content statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map(({ label, value, sub, Icon, href }) => (
            <Link key={label} href={href} className="group block">
              <Card
                variant="elevated"
                shape="lg"
                padding="md"
                interactive
                className="h-full"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="type-label-large text-on-surface-variant">
                      {label}
                    </p>
                    <p className="type-display-small mt-1 text-on-surface">
                      {value}
                    </p>
                    <p className="type-body-small mt-1 text-on-surface-variant">
                      {sub}
                    </p>
                  </div>
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Shortcuts & Recent Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          variant="outlined"
          shape="xl"
          padding="lg"
          className="lg:col-span-4"
        >
          <CardHeader>
            <CardTitle>Quick Shortcuts</CardTitle>
            <CardDescription>Jump directly to common tasks.</CardDescription>
          </CardHeader>
          <CardContent className="mt-4 flex flex-col gap-2">
            <Link
              href="/admin/posts/new"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 type-label-large text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <NotebookText size={18} strokeWidth={1.8} className="text-primary" />
              <span>Create new post</span>
            </Link>
            <Link
              href="/admin/projects/new"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 type-label-large text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <FolderGit2 size={18} strokeWidth={1.8} className="text-primary" />
              <span>Create new project</span>
            </Link>
            <Link
              href="/admin/media"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 type-label-large text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <Images size={18} strokeWidth={1.8} className="text-primary" />
              <span>Open Media Library</span>
            </Link>
            <Link
              href="/admin/categories"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 type-label-large text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <FolderTree size={18} strokeWidth={1.8} className="text-primary" />
              <span>Manage categories</span>
            </Link>
            <Link
              href="/admin/tags"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 type-label-large text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <Tag size={18} strokeWidth={1.8} className="text-primary" />
              <span>Manage tags</span>
            </Link>
          </CardContent>
        </Card>

        <Card
          variant="elevated"
          shape="xl"
          padding="lg"
          className="lg:col-span-8"
        >
          <CardHeader>
            <CardTitle>Recent Content</CardTitle>
            <CardDescription>
              Recently created or updated posts and projects.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-4">
            {recent.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-outline-variant px-6 py-10 text-center">
                <p className="type-title-medium text-on-surface">
                  No content in Supabase yet
                </p>
                <p className="type-body-medium mt-1 max-w-md text-on-surface-variant">
                  Create your first blog post or project to populate your CMS.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-outline-variant/60">
                {recent.map((item) => {
                  const editHref =
                    item.kind === "post"
                      ? `/admin/posts/${item.id}/edit`
                      : `/admin/projects/${item.id}/edit`;

                  return (
                    <li key={`${item.kind}-${item.id}`}>
                      <Link
                        href={editHref}
                        className="flex items-center justify-between gap-4 py-3 transition-colors hover:opacity-80"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="type-label-small uppercase tracking-wider text-on-surface-variant">
                              {item.kind}
                            </span>
                            <span
                              className={cn(
                                "type-label-small rounded-full px-2 py-0.5 capitalize",
                                item.status === "published"
                                  ? "bg-primary-container text-on-primary-container"
                                  : "bg-surface-container-highest text-on-surface-variant",
                              )}
                            >
                              {item.status}
                            </span>
                          </div>
                          <p className="type-title-small mt-0.5 truncate text-on-surface">
                            {item.title}
                          </p>
                        </div>

                        <span className="type-body-small shrink-0 text-on-surface-variant">
                          {formatDate(item.updatedAt)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
