"use client";

import {
  ExternalLink,
  FolderGit2,
  FolderTree,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookText,
  Tag,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Button, IconButton, ThemeToggle } from "@/components/ui";
import { AppIcon } from "@/components/ui/app-icon";
import { logoutAdminAction } from "@/lib/admin/auth-actions";
import { m3Springs, m3Transitions } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin", Icon: LayoutDashboard, exact: true },
  { label: "Posts", href: "/admin/posts", Icon: NotebookText, exact: false },
  { label: "Projects", href: "/admin/projects", Icon: FolderGit2, exact: false },
  { label: "Media", href: "/admin/media", Icon: Images, exact: false },
  { label: "Categories", href: "/admin/categories", Icon: FolderTree, exact: false },
  { label: "Tags", href: "/admin/tags", Icon: Tag, exact: false },
] as const;

function isNavActive(pathname: string, href: string, exact: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export interface AdminShellProps {
  adminEmail: string;
  children: React.ReactNode;
}

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const isClient = useIsClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerId = useId();

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useEffect(() => {
    if (!drawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };

    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) setDrawerOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    mediaQuery.addEventListener("change", handleMediaChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleMediaChange);
    };
  }, [drawerOpen]);

  const navContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-outline-variant/60 px-4">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="inline-flex items-center gap-2.5 text-on-surface"
        >
          <AppIcon size={28} eager markClassName="size-7" />
          <span className="type-title-medium font-semibold tracking-tight">
            CMS
          </span>
          <span className="type-label-small rounded-full bg-primary-container px-2 py-0.5 text-on-primary-container">
            Admin
          </span>
        </Link>

        {onNavigate && (
          <IconButton
            variant="standard"
            aria-label="Close admin menu"
            onClick={onNavigate}
            className="lg:hidden"
          >
            <X size={20} strokeWidth={1.8} />
          </IconButton>
        )}
      </div>

      <nav aria-label="CMS navigation" className="flex flex-1 flex-col gap-1 px-3 py-4">
        {ADMIN_NAV.map(({ label, href, Icon, exact }) => {
          const active = isNavActive(pathname, href, exact);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "flex h-11 items-center gap-3 rounded-full px-4 type-label-large transition-colors duration-150",
                active
                  ? "bg-secondary-container text-on-secondary-container"
                  : "text-on-surface-variant hover:bg-on-surface/[0.06] hover:text-on-surface",
              )}
            >
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}

        <div className="mt-4 border-t border-outline-variant/60 pt-4">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 items-center justify-between rounded-full px-4 type-label-medium text-on-surface-variant transition-colors hover:bg-on-surface/[0.06] hover:text-on-surface"
          >
            <span>View public site</span>
            <ExternalLink size={15} strokeWidth={1.8} aria-hidden="true" />
          </Link>
        </div>
      </nav>

      <div className="mt-auto flex flex-col gap-3 border-t border-outline-variant/60 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="type-label-small text-on-surface-variant">Signed in as</p>
            <p className="type-body-small truncate font-medium text-on-surface">
              {adminEmail}
            </p>
          </div>
          <ThemeToggle variant="compact" />
        </div>

        <form action={logoutAdminAction}>
          <Button
            type="submit"
            variant="outlined"
            size="sm"
            fullWidth
            leadingIcon={<LogOut size={16} strokeWidth={1.8} />}
          >
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-surface lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-outline-variant/70 bg-surface-container-low lg:block">
        {navContent()}
      </aside>

      {/* Mobile & Tablet Top Bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-outline-variant/70 bg-surface/90 px-4 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2">
          <IconButton
            variant="standard"
            aria-label="Open admin menu"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={20} strokeWidth={1.8} />
          </IconButton>
          <span className="type-title-medium font-semibold text-on-surface">
            CMS
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle variant="compact" />
        </div>
      </header>

      {/* Mobile & Tablet Modal Drawer */}
      {isClient &&
        createPortal(
          <AnimatePresence>
            {drawerOpen && (
              <div className="fixed inset-0 z-50 flex lg:hidden">
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={m3Transitions.scrim}
                  onClick={closeDrawer}
                  onTouchEnd={(event) => {
                    event.preventDefault();
                    closeDrawer();
                  }}
                  className="fixed inset-0 touch-none bg-scrim/45 backdrop-blur-[2px]"
                />
                <motion.aside
                  id={drawerId}
                  role="dialog"
                  aria-modal="true"
                  aria-label="CMS navigation"
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={m3Springs.dialog}
                  onClick={(event) => event.stopPropagation()}
                  onTouchEnd={(event) => event.stopPropagation()}
                  className="relative z-10 h-dvh w-[min(19rem,85vw)] rounded-r-2xl bg-surface-container-low shadow-elevation-3"
                >
                  {navContent(closeDrawer)}
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
