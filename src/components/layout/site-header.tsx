"use client";

import {
  BookOpen,
  FolderKanban,
  Home,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AppIcon } from "@/components/ui/app-icon";
import { Container } from "@/components/layout/container";
import { IconButton, ThemeToggle } from "@/components/ui";
import { siteConfig } from "@/lib/config/site";
import { m3Springs } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";

const NAV_ICONS = {
  "/": Home,
  "/about": UserRound,
  "/blog": BookOpen,
  "/projects": FolderKanban,
} as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant/70 bg-surface/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="inline-flex shrink-0 items-center rounded-full pr-2 text-on-surface transition-opacity hover:opacity-85"
        >
          <motion.span
            initial="rest"
            whileHover="hover"
            whileTap="tap"
            className="inline-flex items-center gap-2.5"
          >
            <motion.span
              variants={{
                rest: { scale: 1 },
                hover: { scale: 1.07 },
                tap: { scale: 0.94 },
              }}
              transition={m3Springs.press}
              className="inline-flex shrink-0 items-center justify-center"
            >
              <AppIcon size={32} eager markClassName="size-7 sm:size-8" />
            </motion.span>
            <span className="type-title-medium font-semibold tracking-tight">
              {siteConfig.name}
            </span>
          </motion.span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-outline-variant/80 bg-surface-container-low p-1 md:flex"
        >
          {siteConfig.navigation.map((item) => {
            const active = isRouteActive(pathname, item.href);
            const Icon = NAV_ICONS[item.href];

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-9 items-center gap-2 rounded-full px-4 type-label-large transition-colors duration-150",
                  active
                    ? "text-on-secondary-container"
                    : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="primary-nav-indicator"
                    transition={m3Springs.spatial}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-secondary-container"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2">
                  <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <ThemeToggle variant="segmented" showLabels={false} />
          </div>
          <div className="sm:hidden">
            <ThemeToggle variant="compact" />
          </div>
          <IconButton
            variant="standard"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden"
          >
            {mobileMenuOpen ? (
              <X size={20} strokeWidth={1.8} />
            ) : (
              <Menu size={20} strokeWidth={1.8} />
            )}
          </IconButton>
        </div>
      </Container>

      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={m3Springs.effects}
            className="overflow-hidden border-t border-outline-variant/70 bg-surface-container-low md:hidden"
          >
            <Container className="flex flex-col gap-1 py-4">
              {siteConfig.navigation.map((item) => {
                const active = isRouteActive(pathname, item.href);
                const Icon = NAV_ICONS[item.href];

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex h-11 items-center gap-3 rounded-full px-4 type-label-large transition-colors",
                      active
                        ? "bg-secondary-container text-on-secondary-container"
                        : "text-on-surface-variant hover:bg-on-surface/[0.06] hover:text-on-surface",
                    )}
                  >
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </Container>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
