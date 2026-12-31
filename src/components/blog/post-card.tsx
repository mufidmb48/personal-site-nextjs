import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui";
import { estimateReadingTime, formatDate } from "@/lib/utils/format";
import type { Post } from "@/types/content";

export interface PostCardProps {
  post: Post;
  featured?: boolean;
}

export function PostCard({ post, featured = false }: PostCardProps) {
  const readingMinutes = estimateReadingTime(post.content);

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Card
        variant={featured ? "elevated" : "outlined"}
        padding="none"
        interactive
        className="h-full"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-container">
          <Image
            src={post.coverImage}
            alt={`Cover image for ${post.title}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 ease-emphasized group-hover:scale-[1.03]"
          />
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {post.category && (
              <span className="type-label-medium inline-flex items-center rounded-full bg-secondary-container px-2.5 py-0.5 text-on-secondary-container">
                {post.category.name}
              </span>
            )}
            {post.publishedAt && (
              <span className="type-label-small inline-flex items-center gap-1 text-on-surface-variant">
                <Calendar size={12} strokeWidth={1.9} aria-hidden="true" />
                <time dateTime={post.publishedAt}>
                  {formatDate(post.publishedAt)}
                </time>
              </span>
            )}
            <span className="type-label-small inline-flex items-center gap-1 text-on-surface-variant">
              <Clock size={12} strokeWidth={1.9} aria-hidden="true" />
              {readingMinutes} min read
            </span>
          </div>

          <div className="flex items-start justify-between gap-3">
            <h3 className="type-title-large text-on-surface transition-colors group-hover:text-primary">
              {post.title}
            </h3>
            <ArrowUpRight
              size={18}
              strokeWidth={1.8}
              aria-hidden="true"
              className="mt-1 shrink-0 text-on-surface-variant transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
            />
          </div>

          <p className="type-body-medium line-clamp-3 text-on-surface-variant">
            {post.excerpt}
          </p>

          {post.tags && post.tags.length > 0 && (
            <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
              {post.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag.id}
                  className="type-label-small rounded-sm border border-outline-variant px-2 py-0.5 text-on-surface-variant"
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
