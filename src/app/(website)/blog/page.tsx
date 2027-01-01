import type { Metadata } from "next";
import { BlogBrowser } from "@/components/blog/blog-browser";
import { Container } from "@/components/layout/container";
import { siteConfig } from "@/lib/config/site";
import {
  getAllCategories,
  getAllTags,
  getPublishedPosts,
} from "@/lib/content/posts";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Articles, technical notes, and tutorials on design systems, frontend architecture, and interaction design.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: `Blog | ${siteConfig.name}`,
    description:
      "Articles, technical notes, and tutorials on design systems, frontend architecture, and interaction design.",
    type: "website",
  },
};

export default async function BlogPage() {
  const [posts, categories, tags] = await Promise.all([
    getPublishedPosts(),
    getAllCategories(),
    getAllTags(),
  ]);

  return (
    <Container className="flex flex-col gap-10 py-12 sm:py-16">
      <header className="flex max-w-2xl flex-col gap-3">
        <h1 className="type-display-medium text-on-surface">Blog</h1>
        <p className="type-body-large text-on-surface-variant">
          Essays, tutorials, and practical notes written in MDX. Sample entries
          are currently displayed until CMS content is connected.
        </p>
      </header>

      <BlogBrowser posts={posts} categories={categories} tags={tags} />
    </Container>
  );
}
