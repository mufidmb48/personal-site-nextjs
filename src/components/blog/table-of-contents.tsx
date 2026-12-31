"use client";

import { ChevronDown, List } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { m3Springs } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";
import type { TocHeading } from "@/lib/utils/format";

export interface TableOfContentsProps {
  headings: TocHeading[];
}

export function TableOfContents({ headings }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-96px 0px -65% 0px",
        threshold: 0,
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  const list = (onSelect?: () => void) => (
    <ul className="flex flex-col gap-1">
      {headings.map((heading) => {
        const isActive = activeId === heading.id;
        return (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              onClick={() => {
                setActiveId(heading.id);
                onSelect?.();
              }}
              aria-current={isActive ? "true" : undefined}
              className={cn(
                "type-body-medium block rounded-r-sm border-l-2 py-1.5 transition-colors duration-150",
                heading.level === 3 ? "pl-6 pr-2" : "pl-3 pr-2",
                isActive
                  ? "border-primary bg-primary-container/35 font-medium text-primary"
                  : "border-outline-variant text-on-surface-variant hover:border-outline hover:text-on-surface",
              )}
            >
              {heading.text}
            </a>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Mobile collapsible ToC */}
      <div className="rounded-lg border border-outline-variant bg-surface-container-low lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-left text-on-surface"
        >
          <span className="type-title-small inline-flex items-center gap-2">
            <List size={16} strokeWidth={1.9} aria-hidden="true" />
            On this page
          </span>
          <ChevronDown
            size={18}
            strokeWidth={1.8}
            aria-hidden="true"
            className={cn(
              "text-on-surface-variant transition-transform duration-200",
              mobileOpen && "rotate-180",
            )}
          />
        </button>
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.nav
              aria-label="Table of contents"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={m3Springs.effects}
              className="overflow-hidden border-t border-outline-variant px-4 py-3"
            >
              {list(() => setMobileOpen(false))}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop sticky ToC */}
      <nav
        aria-label="Table of contents"
        className="hidden lg:sticky lg:top-24 lg:block"
      >
        <p className="type-label-medium mb-3 inline-flex items-center gap-2 uppercase tracking-wider text-on-surface-variant">
          <List size={14} strokeWidth={2} aria-hidden="true" />
          On this page
        </p>
        {list()}
      </nav>
    </>
  );
}
