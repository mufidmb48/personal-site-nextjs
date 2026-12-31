import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils/cn";

export type AppIconVariant =
  | "auto"
  | "primary"
  | "light"
  | "dark"
  | "mono-black"
  | "mono-white";

const LOGO_ASSETS: Record<Exclude<AppIconVariant, "auto">, string> = {
  primary: "/svg/app-icon-primary.svg",
  light: "/svg/app-icon-light.svg",
  dark: "/svg/app-icon-dark.svg",
  "mono-black": "/svg/app-icon-mono-black.svg",
  "mono-white": "/svg/app-icon-mono-white.svg",
};

export interface AppIconProps {
  /** Width and height of the square geometric M mark in pixels. */
  size?: number;
  /**
   * Visual variant of the mark.
   * Defaults to `"auto"`, which switches between `app-icon-light.svg` and
   * `app-icon-dark.svg` via CSS using the active theme class on `<html>`.
   */
  variant?: AppIconVariant;
  /** Render the wordmark text beside the mark. Defaults to `false`. */
  showWordmark?: boolean;
  /** Custom wordmark text when `showWordmark` is true. Defaults to `siteConfig.name`. */
  wordmark?: string;
  /** Accessible label for the mark or link when a standalone mark is used. */
  label?: string;
  /** When set, wraps the logo in a Next.js Link (e.g. `"/"`). */
  href?: string;
  /** Optional click handler when rendered as a link. */
  onClick?: () => void;
  /** Additional classes for the root element (link or wrapper span). */
  className?: string;
  /** Additional classes for the mark wrapper (e.g. responsive sizing). */
  markClassName?: string;
  /** Additional classes for the wordmark text. */
  wordmarkClassName?: string;
  /** Load the SVG eagerly for above-the-fold placement such as the header. */
  eager?: boolean;
}

export function AppIcon({
  size = 32,
  variant = "auto",
  showWordmark = false,
  wordmark = siteConfig.name,
  label,
  href,
  onClick,
  className,
  markClassName,
  wordmarkClassName,
  eager = false,
}: AppIconProps) {
  const isDecorativeMark = Boolean(href) || showWordmark || !label;
  const loading = eager ? "eager" : "lazy";
  const imageCommonProps = {
    width: size,
    height: size,
    unoptimized: true,
    loading,
  } as const;

  const markContent =
    variant === "auto" ? (
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center",
          markClassName,
        )}
        style={markClassName ? undefined : { width: size, height: size }}
        {...(!isDecorativeMark
          ? { role: "img" as const, "aria-label": label }
          : { "aria-hidden": true as const })}
      >
        <Image
          src={LOGO_ASSETS.light}
          alt=""
          aria-hidden="true"
          {...imageCommonProps}
          className="brand-logo-light block h-full w-full dark:hidden"
        />
        <Image
          src={LOGO_ASSETS.dark}
          alt=""
          aria-hidden="true"
          {...imageCommonProps}
          className="brand-logo-dark hidden h-full w-full dark:block"
        />
      </span>
    ) : (
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center",
          markClassName,
        )}
        style={markClassName ? undefined : { width: size, height: size }}
      >
        <Image
          src={LOGO_ASSETS[variant]}
          alt={isDecorativeMark ? "" : (label ?? "")}
          aria-hidden={isDecorativeMark ? true : undefined}
          {...imageCommonProps}
          className="block h-full w-full"
        />
      </span>
    );

  const content = (
    <>
      {markContent}
      {showWordmark && (
        <span
          className={cn(
            "type-title-medium font-semibold tracking-tight text-current",
            wordmarkClassName,
          )}
        >
          {wordmark}
        </span>
      )}
    </>
  );

  const wrapperClasses = cn(
    "inline-flex shrink-0 items-center gap-2.5",
    className,
  );

  if (href) {
    const linkAriaLabel =
      label ?? (!showWordmark ? `${siteConfig.name} home` : undefined);

    return (
      <Link
        href={href}
        onClick={onClick}
        aria-label={linkAriaLabel}
        className={wrapperClasses}
      >
        {content}
      </Link>
    );
  }

  return <span className={wrapperClasses}>{content}</span>;
}
