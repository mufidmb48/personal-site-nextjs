import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Layers,
  Mail,
  Palette,
  PenLine,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/shared/reveal";
import {
  buttonVariants,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { siteConfig } from "@/lib/config/site";
import { getProfilePlaceholder } from "@/lib/utils/media";

export const metadata: Metadata = {
  title: "About",
  description:
    "Background, focus areas, and principles behind this personal website.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: `About | ${siteConfig.name}`,
    description:
      "Background, focus areas, and principles behind this personal website.",
    type: "profile",
  },
};

const PRINCIPLES = [
  {
    title: "Clarity before decoration",
    description:
      "Typography, spacing, and surface contrast should guide attention naturally without relying on visual noise.",
    Icon: Palette,
  },
  {
    title: "Systems that stay maintainable",
    description:
      "Reusable components, strict typing, and semantic design tokens keep long-term projects calm to evolve.",
    Icon: Layers,
  },
  {
    title: "Writing as a thinking tool",
    description:
      "Publishing essays and technical notes helps distill complex concepts into clear, reusable references.",
    Icon: PenLine,
  },
] as const;

const SITE_STACK = [
  { label: "Framework", value: "Next.js App Router & React" },
  { label: "Design Language", value: "Custom Material 3 Expressive tokens" },
  { label: "Styling", value: "Tailwind CSS v4 (CSS-first config)" },
  { label: "Content", value: "Server-compiled MDX & Shiki" },
  { label: "Motion", value: "Motion for React with reduced-motion support" },
  { label: "Iconography", value: "Lucide React exclusively" },
] as const;

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-16 py-12 sm:gap-20 sm:py-16">
      <Container>
        <section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <h1 className="type-display-medium text-on-surface">
              Building a thoughtful personal corner of the web
            </h1>
            <div className="flex flex-col gap-4 type-body-large text-on-surface-variant">
              <p>
                This page holds placeholder introductory copy while real
                biographical details, work history, and project narratives are
                prepared. No employment history, credentials, or achievements
                have been invented here.
              </p>
              <p>
                The goal of this site is simple: serve as a durable home for
                long-form writing, technical notes, and selected projects
                designed with Material 3 Expressive principles and comfortable
                editorial typography.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/blog"
                className={buttonVariants({ variant: "filled", size: "md" })}
              >
                <span>Browse writing</span>
                <ArrowRight size={17} strokeWidth={1.9} aria-hidden="true" />
              </Link>
              <Link
                href="/projects"
                className={buttonVariants({ variant: "tonal", size: "md" })}
              >
                <span>Explore projects</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-outline-variant bg-surface-container shadow-elevation-1">
              <Image
                src={getProfilePlaceholder(600)}
                alt="Placeholder portrait photo"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 420px"
                className="object-cover"
              />
            </div>
          </div>
        </section>
      </Container>

      <Container>
        <Reveal>
          <section className="flex flex-col gap-8">
            <div className="flex max-w-2xl flex-col gap-2">
              <p className="type-label-medium uppercase tracking-wider text-primary">
                Principles
              </p>
              <h2 className="type-headline-large text-on-surface">
                How I approach product and code
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {PRINCIPLES.map(({ title, description, Icon }) => (
                <Card key={title} variant="outlined" shape="xl" padding="lg">
                  <CardHeader className="gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-10 items-center justify-center rounded-lg bg-secondary-container text-on-secondary-container"
                    >
                      <Icon size={20} strokeWidth={1.9} />
                    </span>
                    <CardTitle>{title}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-2">{description}</CardContent>
                </Card>
              ))}
            </div>
          </section>
        </Reveal>
      </Container>

      <Container>
        <Reveal>
          <section className="grid grid-cols-1 gap-8 rounded-2xl bg-surface-container-low p-6 sm:p-10 lg:grid-cols-12">
            <div className="flex flex-col gap-3 lg:col-span-5">
              <span
                aria-hidden="true"
                className="inline-flex size-10 items-center justify-center rounded-lg bg-primary-container text-on-primary-container"
              >
                <Code2 size={20} strokeWidth={1.9} />
              </span>
              <h2 className="type-headline-medium text-on-surface">
                Built with intention
              </h2>
              <p className="type-body-medium text-on-surface-variant">
                Every page shares the same semantic design tokens, accessible
                UI primitives, and server-first content architecture designed to
                connect cleanly to Supabase in the next milestone.
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {SITE_STACK.map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-outline-variant bg-surface p-4"
                >
                  <dt className="type-label-medium text-on-surface-variant">
                    {item.label}
                  </dt>
                  <dd className="type-title-small mt-1 text-on-surface">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </Reveal>
      </Container>

      <Container>
        <Reveal>
          <section className="flex flex-col gap-6 rounded-2xl border border-outline-variant bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex flex-col gap-1.5">
              <h2 className="type-headline-small text-on-surface">
                Connect or reach out
              </h2>
              <p className="type-body-medium text-on-surface-variant">
                Replace these placeholder links with real profiles when ready.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={`mailto:${siteConfig.email}`}
                className={buttonVariants({ variant: "filled", size: "sm" })}
              >
                <Mail size={16} strokeWidth={1.9} aria-hidden="true" />
                <span>Email</span>
              </a>
              {siteConfig.social.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "outlined", size: "sm" })}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={15} strokeWidth={1.9} aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        </Reveal>
      </Container>
    </div>
  );
}
