"use client";

import { RotateCcw, Search, SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { PostCard } from "@/components/blog/post-card";
import { Button, Chip, Input } from "@/components/ui";
import type { Category, Post, Tag } from "@/types/content";

export interface BlogBrowserProps {
  posts: Post[];
  categories: Category[];
  tags: Tag[];
}

export function BlogBrowser({ posts, categories, tags }: BlogBrowserProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return posts.filter((post) => {
      if (selectedCategory && post.category?.slug !== selectedCategory) {
        return false;
      }
      if (
        selectedTag &&
        !post.tags?.some((tag) => tag.slug === selectedTag)
      ) {
        return false;
      }
      if (!normalizedQuery) return true;

      const haystack = [
        post.title,
        post.excerpt,
        post.category?.name ?? "",
        ...(post.tags?.map((tag) => tag.name) ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [posts, query, selectedCategory, selectedTag]);

  const hasFilters =
    query.trim().length > 0 ||
    selectedCategory !== null ||
    selectedTag !== null;

  const resetFilters = () => {
    setQuery("");
    setSelectedCategory(null);
    setSelectedTag(null);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-5 rounded-xl border border-outline-variant bg-surface-container-low p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <Input
            label="Search articles"
            placeholder="Search by title, topic, or tag..."
            leadingIcon={<Search size={18} strokeWidth={1.8} />}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            containerClassName="flex-1"
          />
          {hasFilters && (
            <Button
              variant="text"
              size="md"
              leadingIcon={<RotateCcw size={16} strokeWidth={1.9} />}
              onClick={resetFilters}
              className="self-start sm:self-end"
            >
              Clear filters
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="type-label-medium mr-1 text-on-surface-variant">
              Category
            </span>
            <Chip
              variant="filter"
              size="sm"
              selected={selectedCategory === null}
              onClick={() => setSelectedCategory(null)}
            >
              All
            </Chip>
            {categories.map((category) => (
              <Chip
                key={category.id}
                variant="filter"
                size="sm"
                selected={selectedCategory === category.slug}
                onClick={() =>
                  setSelectedCategory((prev) =>
                    prev === category.slug ? null : category.slug,
                  )
                }
              >
                {category.name}
              </Chip>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="type-label-medium mr-1 text-on-surface-variant">
              Tags
            </span>
            {tags.map((tag) => (
              <Chip
                key={tag.id}
                variant="filter"
                size="sm"
                selected={selectedTag === tag.slug}
                onClick={() =>
                  setSelectedTag((prev) =>
                    prev === tag.slug ? null : tag.slug,
                  )
                }
              >
                {tag.name}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <p className="type-body-medium text-on-surface-variant" aria-live="polite">
        Showing {filteredPosts.length}{" "}
        {filteredPosts.length === 1 ? "article" : "articles"}
      </p>

      {filteredPosts.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-outline-variant bg-surface-container-low px-6 py-16 text-center">
          <span
            aria-hidden="true"
            className="inline-flex size-12 items-center justify-center rounded-full bg-surface-container-highest text-on-surface-variant"
          >
            <SearchX size={24} strokeWidth={1.7} />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="type-title-large text-on-surface">
              No matching articles
            </h2>
            <p className="type-body-medium max-w-md text-on-surface-variant">
              Try adjusting your search query or clearing the selected category
              and tag filters.
            </p>
          </div>
          <Button variant="tonal" size="sm" onClick={resetFilters}>
            Reset filters
          </Button>
        </div>
      )}
    </div>
  );
}
