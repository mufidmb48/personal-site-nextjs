import {
  ArrowRight,
  Layers,
  Mail,
  Palette,
  PenLine,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PostCard } from "@/components/blog/post-card";
import { Container } from "@/components/layout/container";
import { ProjectCard } from "@/components/projects/project-card";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeader } from "@/components/shared/section-header";
import { buttonVariants, Card, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { siteConfig } from "@/lib/config/site";
import { getLatestPosts } from "@/lib/content/posts";
import { getFeaturedProjects } from "@/lib/content/projects";
import { getProfilePlaceholder } from "@/lib/utils/media";

export const metadata: Metadata = {
  title: {
    absolute: `${siteConfig.name}`,
  },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

const FOCUS_AREAS = [
  {
    title: "Design Systems",
    description:
      "Token-driven color, typography, and shape foundations that keep interfaces consistent across light and dark modes.",
    Icon: Palette,
    tone: "bg-primary-container text-on-primary-container",
  },
  {
    title: "Frontend Architecture",
    description:
      "Maintainable React and Next.js applications that favor Server Components, clear boundaries, and fast initial loads.",
    Icon: Layers,
    tone: "bg-secondary-container text-on-secondary-container",
  },
  {
    title: "Technical Writing",
    description:
      "Notes, walkthroughs, and editorial essays focused on clarity, reading comfort, and practical engineering craft.",
    Icon: PenLine,
    tone: "bg-tertiary-container text-on-tertiary-container",
  },
] as const;

export default async function HomePage() {
  const [featuredProjects, latestPosts] = await Promise.all([
    getFeaturedProjects(3),
    getLatestPosts(3),
  ]);

  return (
    <div className="flex flex-col gap-20 py-10 sm:gap-24 sm:py-14">
      {/* Hero */}
      <Container>
        <section className="relative overflow-hidden rounded-2xl border border-outline-variant/80 bg-surface-container-low p-6 sm:p-10 lg:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-primary-container/50 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-16 size-72 rounded-full bg-tertiary-container/45 blur-3xl"
          />

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col gap-6 lg:col-span-7">

              <h1 className="type-display-large text-on-surface">
                {siteConfig.headline}
              </h1>

              <p className="type-body-large max-w-2xl text-on-surface-variant">
                {siteConfig.description} This site collects placeholder entries
                while personal details, essays, and real case studies are
                prepared.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/blog"
                  className={buttonVariants({ variant: "filled", size: "lg" })}
                >
                  <span>Read the blog</span>
                  <ArrowRight size={18} strokeWidth={1.9} aria-hidden="true" />
                </Link>
                <Link
                  href="/projects"
                  className={buttonVariants({ variant: "tonal", size: "lg" })}
                >
                  <span>View projects</span>
                </Link>
                <Link
                  href="/about"
                  className={buttonVariants({ variant: "text", size: "lg" })}
                >
                  <span>More about me</span>
                </Link>
              </div>
            </div>

            <div className="flex justify-start lg:col-span-5 lg:justify-end">
              <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-2xl border border-outline-variant bg-surface-container shadow-elevation-2 sm:max-w-sm">
                <Image
                  src={getProfilePlaceholder(600)}
                  alt="Placeholder portrait image"
                  fill
                  sizes="(max-width: 1024px) 320px, 384px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      </Container>

      {/* About Preview */}
      <Container>
        <Reveal>
          <section className="flex flex-col gap-10">
            <SectionHeader
              eyebrow="About"
              title="A calm space for craft and curiosity"
              description="Focused on building durable interfaces, keeping complexity restrained, and documenting lessons in plain language."
              action={{ label: "About page", href: "/about" }}
            />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {FOCUS_AREAS.map(({ title, description, Icon, tone }) => (
                <Card key={title} variant="filled" shape="xl" padding="lg">
                  <CardHeader className="gap-3">
                    <span
                      aria-hidden="true"
                      className={`inline-flex size-11 items-center justify-center rounded-lg ${tone}`}
                    >
                      <Icon size={20} strokeWidth={1.9} />
                    </span>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </section>
        </Reveal>
      </Container>

      {/* Featured Projects */}
      <Container>
        <Reveal>
          <section className="flex flex-col gap-10">
            <SectionHeader
              eyebrow="Selected Work"
              title="Featured projects"
              description="Placeholder case studies demonstrating the project listing and detail layouts."
              action={{ label: "All projects", href: "/projects" }}
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProjects.map((project, index) => (
                <Reveal key={project.id} delay={index * 0.05} className="h-full">
                  <ProjectCard project={project} elevated />
                </Reveal>
              ))}
            </div>
          </section>
        </Reveal>
      </Container>

      {/* Latest Writing */}
      <Container>
        <Reveal>
          <section className="flex flex-col gap-10">
            <SectionHeader
              eyebrow="Journal"
              title="Latest articles"
              description="Sample MDX articles covering design tokens, App Router patterns, and restrained interface motion."
              action={{ label: "All articles", href: "/blog" }}
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latestPosts.map((post, index) => (
                <Reveal key={post.id} delay={index * 0.05} className="h-full">
                  <PostCard post={post} featured />
                </Reveal>
              ))}
            </div>
          </section>
        </Reveal>
      </Container>

      {/* Contact Callout */}
      <Container>
        <Reveal>
          <section className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary-container p-8 text-on-primary-container sm:flex-row sm:items-center sm:p-10">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="type-headline-medium">Say hello</h2>
              <p className="type-body-large text-on-primary-container/85">
                {siteConfig.availability}. Reach out by email to talk about
                design systems, frontend architecture, or a project idea.
              </p>
            </div>
            <a
              href={`mailto:${siteConfig.email}`}
              className={buttonVariants({ variant: "filled", size: "lg" })}
            >
              <Mail size={18} strokeWidth={1.9} aria-hidden="true" />
              <span>Get in touch</span>
            </a>
          </section>
        </Reveal>
      </Container>
    </div>
  );
}
