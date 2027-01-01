import "@/styles/mdx.css";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TableOfContents } from "@/components/blog/table-of-contents";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui";
import { siteConfig } from "@/lib/config/site";
import {
  getPostBySlug,
  getPostSlugs,
  getPublishedPosts,
} from "@/lib/content/posts";
import { MdxContent } from "@/lib/mdx/render";
import {
  estimateReadingTime,
  extractHeadings,
  formatDate,
} from "@/lib/utils/format";

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  if (slugs.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return { title: "Article not found" };
  }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: `${siteConfig.url}/blog/${post.slug}`,
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt,
      tags: post.tags?.map((tag) => tag.name),
      images: [
        {
          url: post.coverImage,
          width: 1200,
          height: 800,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [post.coverImage],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const allPosts = await getPublishedPosts();
  const currentIndex = allPosts.findIndex((item) => item.slug === post.slug);
  const newerPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
  const olderPost =
    currentIndex >= 0 && currentIndex < allPosts.length - 1
      ? allPosts[currentIndex + 1]
      : null;

  const headings = extractHeadings(post.content);
  const readingMinutes = estimateReadingTime(post.content);

  return (
    <article className="py-10 sm:py-14">
      <Container>
        <div className="mb-8">
          <Link
            href="/blog"
            className={buttonVariants({ variant: "text", size: "sm" })}
          >
            <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" />
            <span>Back to blog</span>
          </Link>
        </div>

        <header className="flex max-w-4xl flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            {post.category && (
              <span className="type-label-medium rounded-full bg-secondary-container px-3 py-1 text-on-secondary-container">
                {post.category.name}
              </span>
            )}
            {post.publishedAt && (
              <span className="type-label-medium inline-flex items-center gap-1.5 text-on-surface-variant">
                <Calendar size={14} strokeWidth={1.9} aria-hidden="true" />
                <time dateTime={post.publishedAt}>
                  {formatDate(post.publishedAt)}
                </time>
              </span>
            )}
            <span className="type-label-medium inline-flex items-center gap-1.5 text-on-surface-variant">
              <Clock size={14} strokeWidth={1.9} aria-hidden="true" />
              {readingMinutes} min read
            </span>
          </div>

          <h1 className="type-display-medium text-on-surface">{post.title}</h1>
          <p className="type-title-medium max-w-3xl text-on-surface-variant">
            {post.excerpt}
          </p>

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {post.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="type-label-small rounded-sm border border-outline-variant bg-surface-container-low px-2.5 py-1 text-on-surface-variant"
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </header>

        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-outline-variant bg-surface-container">
          <Image
            src={post.coverImage}
            alt={`Cover image for ${post.title}`}
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="object-cover"
          />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,68ch)_16rem] lg:justify-between lg:gap-14">
          <div className="flex min-w-0 flex-col gap-8">
            <div className="lg:hidden">
              <TableOfContents headings={headings} />
            </div>

            <MdxContent source={post.content} />
          </div>

          <aside className="hidden lg:block">
            <TableOfContents headings={headings} />
          </aside>
        </div>

        {(newerPost || olderPost) && (
          <nav
            aria-label="Article navigation"
            className="mt-16 grid grid-cols-1 gap-4 border-t border-outline-variant pt-10 sm:grid-cols-2"
          >
            {olderPost ? (
              <Link
                href={`/blog/${olderPost.slug}`}
                className="group flex flex-col gap-1.5 rounded-xl border border-outline-variant bg-surface-container-low p-5 transition-colors hover:border-primary"
              >
                <span className="type-label-medium inline-flex items-center gap-1.5 text-on-surface-variant">
                  <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
                  Previous article
                </span>
                <span className="type-title-medium text-on-surface transition-colors group-hover:text-primary">
                  {olderPost.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {newerPost && (
              <Link
                href={`/blog/${newerPost.slug}`}
                className="group flex flex-col items-start gap-1.5 rounded-xl border border-outline-variant bg-surface-container-low p-5 transition-colors hover:border-primary sm:items-end sm:text-right"
              >
                <span className="type-label-medium inline-flex items-center gap-1.5 text-on-surface-variant">
                  Next article
                  <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="type-title-medium text-on-surface transition-colors group-hover:text-primary">
                  {newerPost.title}
                </span>
              </Link>
            )}
          </nav>
        )}
      </Container>
    </article>
  );
}
