import { ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";
import { AppIcon } from "@/components/ui/app-icon";
import { Container } from "@/components/layout/container";
import { ThemeToggle } from "@/components/ui";
import { siteConfig } from "@/lib/config/site";

async function getCurrentYear(): Promise<number> {
  "use cache";
  return new Date().getUTCFullYear();
}

export async function SiteFooter() {
  const year = await getCurrentYear();

  return (
    <footer className="mt-auto border-t border-outline-variant bg-surface-container-low">
      <Container className="flex flex-col gap-10 py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="flex flex-col gap-3 md:col-span-5">
            <AppIcon
              href="/"
              size={28}
              showWordmark
              className="w-fit text-on-surface transition-opacity hover:opacity-80"
              wordmarkClassName="type-title-large"
            />
            <p className="type-body-medium max-w-sm text-on-surface-variant">
              {siteConfig.description}
            </p>
            <a
              href={`mailto:${siteConfig.email}`}
              className="type-label-large mt-1 inline-flex w-fit items-center gap-2 text-primary transition-opacity hover:opacity-80"
            >
              <Mail size={16} strokeWidth={1.8} aria-hidden="true" />
              <span>{siteConfig.email}</span>
            </a>
          </div>

          <div className="flex flex-col gap-3 md:col-span-3">
            <p className="type-label-medium uppercase tracking-wider text-on-surface-variant">
              Navigation
            </p>
            <ul className="flex flex-col gap-2">
              {siteConfig.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="type-body-medium text-on-surface transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 md:col-span-4">
            <p className="type-label-medium uppercase tracking-wider text-on-surface-variant">
              Elsewhere
            </p>
            <ul className="flex flex-col gap-2">
              {siteConfig.social.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="type-body-medium inline-flex items-center gap-1.5 text-on-surface transition-colors hover:text-primary"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className="text-on-surface-variant"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-outline-variant pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="type-body-small text-on-surface-variant">
            {year} {siteConfig.name}. Built with Next.js and Material 3
            Expressive design tokens.
          </p>
        </div>
      </Container>
    </footer>
  );
}
