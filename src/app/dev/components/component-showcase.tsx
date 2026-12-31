"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Heart,
  Info,
  Mail,
  Plus,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Chip,
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  IconButton,
  Input,
  ThemeToggle,
} from "@/components/ui";
import { useTheme } from "@/hooks/use-theme";

const INITIAL_TAGS = ["Design Systems", "Next.js", "Motion", "Accessibility"];
const FILTER_OPTIONS = ["Articles", "Tutorials", "Notes", "Projects"];

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-5 border-t border-outline-variant pt-10 first:border-t-0 first:pt-0">
      <div className="flex flex-col gap-1">
        <h2 className="type-headline-small text-on-surface">{title}</h2>
        <p className="type-body-medium max-w-2xl text-on-surface-variant">
          {description}
        </p>
      </div>
      {children}
    </section>
  );
}

export function ComponentShowcase() {
  const { preference, resolvedTheme } = useTheme();
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(true);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([
    "Articles",
    "Notes",
  ]);
  const [tags, setTags] = useState<string[]>(INITIAL_TAGS);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [email, setEmail] = useState("");
  const dialogInputRef = useRef<HTMLInputElement>(null);

  const toggleFilter = (item: string) => {
    setSelectedFilters((prev) =>
      prev.includes(item) ? prev.filter((f) => f !== item) : [...prev, item],
    );
  };

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const triggerLoading = () => {
    setLoadingDemo(true);
    window.setTimeout(() => setLoadingDemo(false), 1400);
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-5 py-10 sm:px-8 sm:py-14">
      <header className="flex flex-col gap-6 rounded-xl bg-surface-container-low p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div className="flex flex-col gap-2">
          <span className="type-label-medium inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-on-primary-container">
            <Sparkles size={14} strokeWidth={2} aria-hidden="true" />
            Development Preview
          </span>
          <h1 className="type-display-small text-on-surface">
            Material 3 Component System
          </h1>
          <p className="type-body-large max-w-2xl text-on-surface-variant">
            Temporary showcase for Milestone 2 primitives using semantic design
            tokens, Lucide icons, and Motion for React. Returns 404 in
            production builds.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <ThemeToggle />
          <p className="type-label-small text-on-surface-variant">
            Preference: <span className="text-on-surface">{preference}</span>{" "}
            / Active: <span className="text-on-surface">{resolvedTheme}</span>
          </p>
        </div>
      </header>

      <Section
        title="Theme Toggle"
        description="Segmented radio group with shared layoutId indicator and compact IconButton cycler."
      >
        <div className="flex flex-wrap items-center gap-4">
          <ThemeToggle variant="segmented" showLabels />
          <ThemeToggle variant="segmented" showLabels={false} />
          <ThemeToggle variant="compact" />
        </div>
      </Section>

      <Section
        title="Buttons"
        description="Filled, tonal, outlined, and text variants with M3 Expressive press morph, icons, loading, and disabled states."
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="filled" leadingIcon={<Plus size={18} />}>
              Filled
            </Button>
            <Button variant="tonal" trailingIcon={<ArrowRight size={18} />}>
              Tonal
            </Button>
            <Button variant="outlined">Outlined</Button>
            <Button variant="text" trailingIcon={<ArrowUpRight size={18} />}>
              Text
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="filled" size="sm">
              Small
            </Button>
            <Button variant="filled" size="md">
              Medium
            </Button>
            <Button variant="filled" size="lg">
              Large
            </Button>
            <Button
              variant="tonal"
              loading={loadingDemo}
              onClick={triggerLoading}
            >
              {loadingDemo ? "Saving" : "Test Loading"}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="filled" disabled>
              Filled Disabled
            </Button>
            <Button variant="tonal" disabled>
              Tonal Disabled
            </Button>
            <Button variant="outlined" disabled>
              Outlined Disabled
            </Button>
            <Button variant="text" disabled>
              Text Disabled
            </Button>
          </div>
        </div>
      </Section>

      <Section
        title="Icon Buttons"
        description="Standard, filled, tonal, and outlined variants with required accessible names and toggleable selection states."
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <IconButton
              variant="standard"
              aria-label={liked ? "Unlike article" : "Like article"}
              selected={liked}
              onClick={() => setLiked((prev) => !prev)}
            >
              <Heart
                size={20}
                strokeWidth={1.8}
                fill={liked ? "currentColor" : "none"}
              />
            </IconButton>
            <IconButton
              variant="filled"
              aria-label="Create new post"
            >
              <Plus size={20} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="tonal"
              aria-label={bookmarked ? "Remove bookmark" : "Save bookmark"}
              selected={bookmarked}
              onClick={() => setBookmarked((prev) => !prev)}
            >
              <Bookmark
                size={20}
                strokeWidth={1.8}
                fill={bookmarked ? "currentColor" : "none"}
              />
            </IconButton>
            <IconButton
              variant="outlined"
              aria-label="Share page"
            >
              <Share2 size={20} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="outlined"
              selected={liked}
              aria-label="Toggle favorite state"
              onClick={() => setLiked((prev) => !prev)}
            >
              <Heart
                size={20}
                strokeWidth={1.8}
                fill={liked ? "currentColor" : "none"}
              />
            </IconButton>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <IconButton variant="filled" size="sm" aria-label="Small action">
              <Search size={18} strokeWidth={1.8} />
            </IconButton>
            <IconButton variant="filled" size="md" aria-label="Medium action">
              <Search size={20} strokeWidth={1.8} />
            </IconButton>
            <IconButton variant="filled" size="lg" aria-label="Large action">
              <Search size={24} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="standard"
              disabled
              aria-label="Disabled standard"
            >
              <Share2 size={20} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="filled"
              disabled
              aria-label="Disabled filled"
            >
              <Plus size={20} strokeWidth={1.8} />
            </IconButton>
            <IconButton variant="tonal" disabled aria-label="Disabled tonal">
              <Bookmark size={20} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="outlined"
              disabled
              aria-label="Disabled outlined"
            >
              <Trash2 size={20} strokeWidth={1.8} />
            </IconButton>
          </div>
        </div>
      </Section>

      <Section
        title="Cards"
        description="Elevated, filled, and outlined surface variants with optional subtle hover elevation and press motion."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <Card variant="elevated" interactive>
            <CardHeader>
              <CardTitle>Elevated Card</CardTitle>
              <CardDescription>
                Uses surface-container-low with elevation level 1 and lifts on
                hover.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-3">
              Ideal for featured writing, interactive highlights, and primary
              editorial entries.
            </CardContent>
            <CardFooter>
              <Button variant="tonal" size="sm">
                Read more
              </Button>
            </CardFooter>
          </Card>

          <Card variant="filled" interactive>
            <CardHeader>
              <CardTitle>Filled Card</CardTitle>
              <CardDescription>
                Uses surface-container-highest for clear tonal separation
                without borders.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-3">
              Works well inside multi-column layouts alongside low-contrast
              background surfaces.
            </CardContent>
            <CardFooter>
              <Button variant="text" size="sm" trailingIcon={<ArrowRight size={16} />}>
                Explore
              </Button>
            </CardFooter>
          </Card>

          <Card variant="outlined" interactive>
            <CardHeader>
              <CardTitle>Outlined Card</CardTitle>
              <CardDescription>
                Uses the base surface token paired with an outline-variant
                border.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-3">
              Provides crisp visual structure for dense lists, project grids,
              and settings panels.
            </CardContent>
            <CardFooter>
              <Button variant="outlined" size="sm">
                Details
              </Button>
            </CardFooter>
          </Card>
        </div>
      </Section>

      <Section
        title="Chips"
        description="Assist, filter (with animated check indicator), removable input, and suggestion chips."
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Chip
              variant="assist"
              leadingIcon={<SlidersHorizontal size={16} />}
            >
              Assist Action
            </Chip>
            <Chip variant="assist" disabled>
              Disabled Assist
            </Chip>
            <Chip variant="suggestion" leadingIcon={<Info size={16} />}>
              Design Notes
            </Chip>
            <Chip variant="suggestion">Architecture</Chip>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {FILTER_OPTIONS.map((option) => (
              <Chip
                key={option}
                variant="filter"
                selected={selectedFilters.includes(option)}
                onClick={() => toggleFilter(option)}
              >
                {option}
              </Chip>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {tags.map((tag) => (
              <Chip
                key={tag}
                variant="input"
                leadingIcon={<Tag size={14} />}
                onRemove={() => removeTag(tag)}
              >
                {tag}
              </Chip>
            ))}
            {tags.length < INITIAL_TAGS.length && (
              <Button
                variant="text"
                size="sm"
                onClick={() => setTags(INITIAL_TAGS)}
              >
                Restore tags
              </Button>
            )}
          </div>
        </div>
      </Section>

      <Section
        title="Inputs"
        description="Outlined and filled variants demonstrating default, focused, supporting text, error, and disabled states."
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            leadingIcon={<Mail size={18} />}
            supportingText="Used only for demo validation."
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Input
            label="Search articles"
            variant="filled"
            placeholder="Material 3 tokens"
            leadingIcon={<Search size={18} />}
            supportingText="Filled variant using surface-container-highest."
          />
          <Input
            label="Slug"
            required
            defaultValue="invalid slug!"
            error="Slugs may only contain lowercase letters, numbers, and hyphens."
          />
          <Input
            label="Read-only identifier"
            disabled
            defaultValue="post_01j9x8k2"
            supportingText="Disabled input state."
          />
        </div>
      </Section>

      <Section
        title="Dialogs"
        description="Accessible modal dialogs with focus trap, Escape dismissal, backdrop click, scroll lock, and Motion spring transitions."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="filled" onClick={() => setDialogOpen(true)}>
            Open Form Dialog
          </Button>
          <Button variant="outlined" onClick={() => setConfirmOpen(true)}>
            Open Confirmation Dialog
          </Button>
        </div>

        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          initialFocusRef={dialogInputRef}
        >
          <DialogHeader>
            <DialogTitle>Subscribe to notes</DialogTitle>
            <DialogDescription>
              Demonstrates initial focus, Tab cycling inside the modal, and
              restoring focus to the trigger on close.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            <Input
              ref={dialogInputRef}
              label="Display name"
              placeholder="Alex"
              supportingText="Press Escape or click outside to close."
            />
            <Input
              label="Email"
              type="email"
              placeholder="alex@example.com"
              leadingIcon={<Mail size={18} />}
            />
          </DialogBody>
          <DialogFooter>
            <Button variant="text" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="filled" onClick={() => setDialogOpen(false)}>
              Save preferences
            </Button>
          </DialogFooter>
        </Dialog>

        <Dialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          size="sm"
        >
          <DialogHeader>
            <DialogTitle>Discard draft?</DialogTitle>
            <DialogDescription>
              Unsaved changes in this preview dialog will be cleared.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="text" onClick={() => setConfirmOpen(false)}>
              Keep editing
            </Button>
            <Button variant="tonal" onClick={() => setConfirmOpen(false)}>
              Discard
            </Button>
          </DialogFooter>
        </Dialog>
      </Section>
    </main>
  );
}
