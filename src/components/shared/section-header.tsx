import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui";
import { cn } from "@/lib/utils/cn";

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    href: string;
  };
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="flex max-w-2xl flex-col gap-2">
        {eyebrow && (
          <p className="type-label-medium uppercase tracking-wider text-primary">
            {eyebrow}
          </p>
        )}
        <h2 className="type-headline-large text-on-surface">{title}</h2>
        {description && (
          <p className="type-body-large text-on-surface-variant">
            {description}
          </p>
        )}
      </div>

      {action && (
        <Link
          href={action.href}
          className={buttonVariants({ variant: "tonal", size: "sm" })}
        >
          <span>{action.label}</span>
          <ArrowRight size={16} strokeWidth={1.9} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
