import "@/styles/mdx.css";
import {
  Archive,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Code2,
  ExternalLink,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui";
import { siteConfig } from "@/lib/config/site";
import { getProjectBySlug, getProjectSlugs } from "@/lib/content/projects";
import { MdxContent } from "@/lib/mdx/render";
import type { ProjectLink } from "@/types/content";

export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  if (slugs.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return { title: "Project not found" };
  }

  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.description,
      url: `${siteConfig.url}/projects/${project.slug}`,
      images: [
        {
          url: project.coverImage,
          width: 1200,
          height: 800,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description,
      images: [project.coverImage],
    },
  };
}

function getLinkIcon(kind: ProjectLink["kind"]) {
  switch (kind) {
    case "repository":
      return <Code2 size={16} strokeWidth={1.9} aria-hidden="true" />;
    case "documentation":
      return <BookOpen size={16} strokeWidth={1.9} aria-hidden="true" />;
    case "live":
    default:
      return <ExternalLink size={16} strokeWidth={1.9} aria-hidden="true" />;
  }
}

export default async function ProjectDetailPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  const isArchived = project.status === "archived";

  return (
    <article className="py-10 sm:py-14">
      <Container>
        <div className="mb-8">
          <Link
            href="/projects"
            className={buttonVariants({ variant: "text", size: "sm" })}
          >
            <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" />
            <span>Back to projects</span>
          </Link>
        </div>

        <header className="flex max-w-4xl flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={
                isArchived
                  ? "type-label-medium inline-flex items-center gap-1.5 rounded-full bg-surface-container-highest px-3 py-1 text-on-surface-variant"
                  : "type-label-medium inline-flex items-center gap-1.5 rounded-full bg-tertiary-container px-3 py-1 text-on-tertiary-container"
              }
            >
              {isArchived ? (
                <Archive size={14} strokeWidth={2} aria-hidden="true" />
              ) : (
                <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
              )}
              {isArchived ? "Archived" : "Published"}
            </span>
            {project.year && (
              <span className="type-label-medium text-on-surface-variant">
                {project.year}
              </span>
            )}
          </div>

          <h1 className="type-display-medium text-on-surface">
            {project.title}
          </h1>
          <p className="type-title-medium max-w-3xl text-on-surface-variant">
            {project.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {project.links.map((link, index) => (
              <a
                key={`${link.kind}-${link.label}`}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: index === 0 ? "filled" : "outlined",
                  size: "md",
                })}
              >
                {getLinkIcon(link.kind)}
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </header>

        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-outline-variant bg-surface-container">
          <Image
            src={project.coverImage}
            alt={`Preview image for ${project.title}`}
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="object-cover"
          />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,68ch)_18rem] lg:justify-between lg:gap-12">
          <MdxContent source={project.content} />

          <aside className="flex flex-col gap-5">
            <div className="rounded-xl border border-outline-variant bg-surface-container-low p-5">
              <h2 className="type-title-small text-on-surface">Technologies</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="type-label-small rounded-sm border border-outline-variant bg-surface px-2.5 py-1 text-on-surface-variant"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-outline-variant bg-surface-container-low p-5">
              <h2 className="type-title-small text-on-surface">Status</h2>
              <p className="type-body-medium mt-2 text-on-surface-variant">
                {isArchived
                  ? "Archived placeholder entry retained for reference."
                  : "Published placeholder entry showcasing the project detail layout."}
              </p>
            </div>
          </aside>
        </div>
      </Container>
    </article>
  );
}
