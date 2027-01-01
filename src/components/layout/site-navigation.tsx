"use client";

import {
  FolderGit2,
  House,
  Menu,
  NotebookText,
  PanelLeftClose,
  UserRound,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { Container } from "@/components/layout/container";
import { IconButton, ThemeToggle } from "@/components/ui";
import { AppIcon } from "@/components/ui/app-icon";
import { siteConfig } from "@/lib/config/site";
import { m3Springs, m3Transitions } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";

const NAV_ICONS = {
  "/": House,
  "/about": UserRound,
  "/blog": NotebookText,
  "/projects": FolderGit2,
} as const;

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter(
    (el) => !el.hasAttribute("aria-hidden") && el.offsetParent !== null,
  );
}

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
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

export function SiteNavigation() {
  const pathname = usePathname();
  const isClient = useIsClient();
  const [desktopExpanded, setDesktopExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const railNavId = useId();
  const drawerId = useId();
  const drawerTitleId = useId();

  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const closeMobileDrawer = useCallback(() => {
    setMobileOpen(false);
  }, []);

  // Close mobile drawer automatically if viewport crosses into desktop (lg: 1024px)
  // or on browser back/forward navigation.
  useEffect(() => {
    if (!mobileOpen) return;

    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileOpen(false);
      }
    };
    const handlePopState = () => {
      setMobileOpen(false);
    };

    mediaQuery.addEventListener("change", handleMediaChange);
    window.addEventListener("popstate", handlePopState);
    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [mobileOpen]);

  // Modal focus trap, Escape dismissal, scroll lock, and focus restoration.
  useEffect(() => {
    if (!mobileOpen) return;

    const triggerElement = menuTriggerRef.current;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : triggerElement;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      if (closeButtonRef.current) {
        closeButtonRef.current.focus();
        return;
      }
      const panel = drawerRef.current;
      if (!panel) return;
      const focusable = getFocusableElements(panel);
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        panel.focus();
      }
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setMobileOpen(false);
        return;
      }

      if (event.key === "Tab") {
        const panel = drawerRef.current;
        if (!panel) return;
        const focusable = getFocusableElements(panel);
        if (focusable.length === 0) {
          event.preventDefault();
          panel.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !panel.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !panel.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      const restoreTarget = triggerElement ?? previousFocusRef.current;
      restoreTarget?.focus();
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Tablet & Mobile Top App Bar (< lg) */}
      <header className="sticky top-0 z-40 border-b border-outline-variant/70 bg-surface/85 backdrop-blur-md lg:hidden">
        <Container className="flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <IconButton
              ref={menuTriggerRef}
              variant="standard"
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={mobileOpen}
              aria-controls={drawerId}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              <Menu size={20} strokeWidth={1.8} />
            </IconButton>

            <Link
              href="/"
              onClick={closeMobileDrawer}
              className="inline-flex shrink-0 items-center gap-2.5 rounded-full pr-2 text-on-surface transition-opacity hover:opacity-85"
            >
              <AppIcon size={28} eager markClassName="size-7" />
              <span className="type-title-medium font-semibold tracking-tight">
                {siteConfig.name}
              </span>
            </Link>
          </div>
        </Container>
      </header>

      {/* Desktop Collapsible / Expandable Navigation Rail (lg+) */}
      <motion.aside
        aria-label="Site navigation"
        initial={false}
        animate={{ width: desktopExpanded ? 256 : 80 }}
        transition={m3Springs.spatial}
        className="sticky top-0 z-30 hidden h-dvh shrink-0 flex-col border-r border-outline-variant/70 bg-surface-container-low py-4 lg:flex"
      >
        {/* Brand & Expand/Collapse Control */}
        <div
          className={cn(
            "flex shrink-0 px-3",
            desktopExpanded
              ? "flex-row items-center justify-between"
              : "flex-col items-center gap-3",
          )}
        >
          {desktopExpanded ? (
            <>
              <Link
                href="/"
                className="inline-flex min-w-0 items-center gap-2.5 rounded-full py-1 pr-2 text-on-surface transition-opacity hover:opacity-85"
              >
                <AppIcon size={30} eager markClassName="size-7.5 shrink-0" />
                <motion.span
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={m3Transitions.subtleFade}
                  className="type-title-medium truncate font-semibold tracking-tight"
                >
                  {siteConfig.name}
                </motion.span>
              </Link>
              <IconButton
                variant="standard"
                aria-label="Collapse navigation"
                aria-expanded={true}
                aria-controls={railNavId}
                onClick={() => setDesktopExpanded(false)}
              >
                <PanelLeftClose size={20} strokeWidth={1.8} />
              </IconButton>
            </>
          ) : (
            <>
              <div className="group relative flex justify-center">
                <IconButton
                  variant="standard"
                  aria-label="Expand navigation"
                  aria-expanded={false}
                  aria-controls={railNavId}
                  onClick={() => setDesktopExpanded(true)}
                >
                  <Menu size={20} strokeWidth={1.8} />
                </IconButton>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-sm bg-inverse-surface px-2.5 py-1 type-label-medium text-inverse-on-surface opacity-0 shadow-elevation-2 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  Expand navigation
                </span>
              </div>

              <div className="group relative flex justify-center">
                <AppIcon
                  href="/"
                  size={32}
                  eager
                  label={`${siteConfig.name} home`}
                  className="rounded-full p-1 transition-opacity hover:opacity-85"
                />
                <span
                  role="tooltip"
                  className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-sm bg-inverse-surface px-2.5 py-1 type-label-medium text-inverse-on-surface opacity-0 shadow-elevation-2 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  {siteConfig.name}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Primary Navigation Destinations */}
        <nav
          id={railNavId}
          aria-label="Primary navigation"
          className={cn(
            "mt-6 flex flex-1 flex-col gap-1.5",
            desktopExpanded ? "px-3" : "items-center px-2",
          )}
        >
          {siteConfig.navigation.map((item) => {
            const active = isRouteActive(pathname, item.href);
            const Icon = NAV_ICONS[item.href];

            return (
              <div
                key={item.href}
                className={cn(
                  "group relative",
                  desktopExpanded ? "w-full" : "flex justify-center",
                )}
              >
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  aria-label={desktopExpanded ? undefined : item.label}
                  className={cn(
                    "relative inline-flex items-center rounded-full transition-colors duration-150",
                    desktopExpanded
                      ? "h-11 w-full gap-3 px-3.5"
                      : "h-10 w-14 justify-center",
                    active
                      ? "text-on-secondary-container"
                      : "text-on-surface-variant hover:bg-on-surface/[0.06] hover:text-on-surface",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-rail-active-pill"
                      transition={m3Springs.spatial}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-secondary-container"
                    />
                  )}
                  <span className="relative z-10 inline-flex shrink-0 items-center justify-center">
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  {desktopExpanded && (
                    <motion.span
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={m3Transitions.subtleFade}
                      className="relative z-10 truncate type-label-large whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </Link>

                {!desktopExpanded && (
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-sm bg-inverse-surface px-2.5 py-1 type-label-medium text-inverse-on-surface opacity-0 shadow-elevation-2 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    {item.label}
                  </span>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom Theme Toggle */}
        <div
          className={cn(
            "mt-auto border-t border-outline-variant/60 pt-4",
            desktopExpanded ? "px-3" : "flex justify-center px-2",
          )}
        >
          {desktopExpanded ? (
            <div className="flex items-center justify-between gap-2 rounded-xl px-2 py-1">
              <span className="type-label-medium text-on-surface-variant">
                Theme
              </span>
              <ThemeToggle variant="segmented" showLabels={false} />
            </div>
          ) : (
            <div className="group relative flex justify-center">
              <ThemeToggle variant="compact" />
              <span
                role="tooltip"
                className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-sm bg-inverse-surface px-2.5 py-1 type-label-medium text-inverse-on-surface opacity-0 shadow-elevation-2 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
              >
                Switch theme
              </span>
            </div>
          )}
        </div>
      </motion.aside>

      {/* Tablet & Mobile Modal Navigation Drawer (< lg) */}
      {isClient &&
        createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <div className="fixed inset-0 z-50 flex lg:hidden">
                {/* Dimmed Scrim */}
                <motion.div
                  key="nav-drawer-scrim"
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={m3Transitions.scrim}
                  onClick={closeMobileDrawer}
                  onTouchEnd={(event) => {
                    event.preventDefault();
                    closeMobileDrawer();
                  }}
                  className="fixed inset-0 touch-none bg-scrim/45 backdrop-blur-[2px]"
                />

                {/* Modal Drawer Panel */}
                <motion.aside
                  key="nav-drawer-panel"
                  id={drawerId}
                  ref={drawerRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={drawerTitleId}
                  tabIndex={-1}
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={m3Springs.dialog}
                  onClick={(event) => event.stopPropagation()}
                  onTouchEnd={(event) => event.stopPropagation()}
                  className="relative z-10 flex h-dvh w-[min(20rem,85vw)] flex-col rounded-r-2xl bg-surface-container-low text-on-surface shadow-elevation-3 outline-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]"
                >
                  {/* Drawer Header */}
                  <div className="flex h-16 shrink-0 items-center justify-between border-b border-outline-variant/60 px-4">
                    <Link
                      href="/"
                      onClick={closeMobileDrawer}
                      className="inline-flex items-center gap-2.5 rounded-full pr-2 text-on-surface transition-opacity hover:opacity-85"
                    >
                      <AppIcon size={28} eager markClassName="size-7" />
                      <span
                        id={drawerTitleId}
                        className="type-title-medium font-semibold tracking-tight"
                      >
                        {siteConfig.name}
                      </span>
                    </Link>

                    <IconButton
                      ref={closeButtonRef}
                      variant="standard"
                      aria-label="Close navigation menu"
                      onClick={closeMobileDrawer}
                    >
                      <X size={20} strokeWidth={1.8} />
                    </IconButton>
                  </div>

                  {/* Drawer Navigation Destinations */}
                  <nav
                    aria-label="Mobile navigation"
                    className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-4"
                  >
                    {siteConfig.navigation.map((item) => {
                      const active = isRouteActive(pathname, item.href);
                      const Icon = NAV_ICONS[item.href];

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={closeMobileDrawer}
                          className={cn(
                            "flex h-12 items-center gap-3 rounded-full px-4 type-label-large transition-colors duration-150",
                            active
                              ? "bg-secondary-container text-on-secondary-container"
                              : "text-on-surface-variant hover:bg-on-surface/[0.06] hover:text-on-surface",
                          )}
                        >
                          <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </nav>

                  {/* Drawer Bottom Theme Toggle */}
                  <div className="mt-auto border-t border-outline-variant/60 px-4 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="type-label-medium text-on-surface-variant">
                        Theme
                      </span>
                      <ThemeToggle variant="segmented" showLabels={false} />
                    </div>
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
