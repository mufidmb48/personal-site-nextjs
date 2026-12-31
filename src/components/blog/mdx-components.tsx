import { Info } from "lucide-react";
import type { MDXComponents } from "mdx/types";
import Image from "next/image";
import Link from "next/link";
import { Children, isValidElement, type ReactNode } from "react";
import { codeToHtml } from "shiki";
import { slugifyHeading } from "@/lib/utils/format";

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function Callout({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <aside className="my-8 flex gap-3.5 rounded-lg border border-outline-variant bg-surface-container-low p-5">
      <span
        aria-hidden="true"
        className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container"
      >
        <Info size={16} strokeWidth={2} />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        {title && (
          <p className="type-title-small text-on-surface">{title}</p>
        )}
        <div className="type-body-medium text-on-surface-variant [&>p]:my-0">
          {children}
        </div>
      </div>
    </aside>
  );
}

async function highlightCode(rawCode: string, lang: string): Promise<string> {
  "use cache";
  try {
    return await codeToHtml(rawCode, {
      lang,
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
      defaultColor: false,
    });
  } catch {
    return await codeToHtml(rawCode, {
      lang: "plaintext",
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
      defaultColor: false,
    });
  }
}

async function CodeBlock({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const languageMatch = /language-([\w-]+)/.exec(className ?? "");
  const lang = languageMatch?.[1] ?? "plaintext";
  const rawCode = extractText(children).replace(/\n$/, "");
  const html = await highlightCode(rawCode, lang);

  return (
    <figure className="my-8 overflow-hidden rounded-lg border border-outline-variant bg-surface-container-low">
      <figcaption className="flex items-center justify-between border-b border-outline-variant bg-surface-container px-4 py-2">
        <span className="type-label-small font-mono uppercase tracking-wider text-on-surface-variant">
          {lang}
        </span>
      </figcaption>
      <div
        className="p-4 sm:p-5"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  );
}

/**
 * Builds a fresh MDX component map per render so duplicate heading IDs
 * match extractHeadings() deterministically.
 */
export function createMdxComponents(): MDXComponents {
  const usedIds = new Map<string, number>();

  const getHeadingId = (children: ReactNode): string => {
    const baseId = slugifyHeading(extractText(children));
    if (!baseId) return "";
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    return count === 0 ? baseId : `${baseId}-${count}`;
  };

  return {
    Callout,
    h1: ({ children }) => (
      <h1 className="type-headline-large mt-10 mb-4 text-on-surface">
        {children}
      </h1>
    ),
    h2: ({ children }) => {
      const id = getHeadingId(children);
      return (
        <h2
          id={id}
          className="type-headline-small mt-12 mb-4 scroll-mt-24 text-on-surface"
        >
          {children}
        </h2>
      );
    },
    h3: ({ children }) => {
      const id = getHeadingId(children);
      return (
        <h3
          id={id}
          className="type-title-large mt-9 mb-3 scroll-mt-24 text-on-surface"
        >
          {children}
        </h3>
      );
    },
    h4: ({ children }) => (
      <h4 className="type-title-medium mt-6 mb-2 text-on-surface">
        {children}
      </h4>
    ),
    p: ({ children }) => (
      <p className="type-body-large my-5 text-on-surface-variant [&>strong]:font-semibold [&>strong]:text-on-surface">
        {children}
      </p>
    ),
    strong: ({ children }) => (
      <strong className="font-semibold text-on-surface">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    a: ({ href = "", children }) => {
      const isExternal = /^https?:\/\//.test(href);
      if (isExternal) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
          >
            {children}
          </a>
        );
      }
      return (
        <Link
          href={href}
          className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
        >
          {children}
        </Link>
      );
    },
    blockquote: ({ children }) => (
      <blockquote className="my-7 rounded-r-lg border-l-4 border-primary bg-surface-container-low px-5 py-3 text-on-surface [&>p]:my-2 [&>p]:type-title-medium [&>p]:text-on-surface">
        {children}
      </blockquote>
    ),
    ul: ({ children }) => (
      <ul className="my-5 flex list-disc flex-col gap-2.5 pl-6 text-on-surface-variant type-body-large marker:text-primary">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="my-5 flex list-decimal flex-col gap-2.5 pl-6 text-on-surface-variant type-body-large marker:font-medium marker:text-primary">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="pl-1">{children}</li>,
    hr: () => <hr className="my-10 border-outline-variant" />,
    table: ({ children }) => (
      <div className="my-8 overflow-x-auto rounded-lg border border-outline-variant">
        <table className="w-full border-collapse text-left type-body-medium">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="border-b border-outline-variant bg-surface-container text-on-surface">
        {children}
      </thead>
    ),
    tbody: ({ children }) => (
      <tbody className="divide-y divide-outline-variant bg-surface-container-low text-on-surface-variant">
        {children}
      </tbody>
    ),
    th: ({ children }) => (
      <th className="px-4 py-3 font-medium type-label-large text-on-surface">
        {children}
      </th>
    ),
    td: ({ children }) => <td className="px-4 py-3 align-top">{children}</td>,
    code: ({ children, className }) => {
      if (className?.includes("language-")) {
        return <code className={className}>{children}</code>;
      }
      return (
        <code className="rounded-xs border border-outline-variant/60 bg-surface-container px-1.5 py-0.5 font-mono text-[0.875em] text-on-surface">
          {children}
        </code>
      );
    },
    pre: ({ children }) => {
      const firstChild = Children.toArray(children)[0];
      if (
        isValidElement<{ children?: ReactNode; className?: string }>(firstChild)
      ) {
        return (
          <CodeBlock className={firstChild.props.className}>
            {firstChild.props.children}
          </CodeBlock>
        );
      }
      return <CodeBlock>{children}</CodeBlock>;
    },
    img: ({ src = "", alt = "" }) => (
      <span className="my-8 block overflow-hidden rounded-lg border border-outline-variant bg-surface-container">
        <Image
          src={src}
          alt={alt}
          width={1200}
          height={675}
          className="h-auto w-full object-cover"
        />
      </span>
    ),
  };
}
