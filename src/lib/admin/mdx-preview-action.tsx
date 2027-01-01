"use server";

import { compile, run } from "@mdx-js/mdx";
import type { ReactNode } from "react";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import { createMdxComponents } from "@/components/blog/mdx-components";
import { requireAdmin } from "@/lib/auth/admin";

export interface MdxPreviewResult {
  node?: ReactNode;
  error?: string;
}

/**
 * Compiles and renders administrator-authored MDX on the server for CMS Live Preview.
 * Never exposed to unauthenticated visitors.
 */
export async function previewMdxAction(
  source: string,
): Promise<MdxPreviewResult> {
  await requireAdmin("/admin/login");

  if (!source.trim()) {
    return { node: null };
  }

  try {
    const compiled = await compile(source, {
      outputFormat: "function-body",
      remarkPlugins: [remarkGfm],
      development: false,
    });

    const mdxModule = await run(String(compiled), {
      ...runtime,
      baseUrl: import.meta.url,
    });

    const Content = mdxModule.default;
    const components = createMdxComponents();

    return {
      node: (
        <div className="mdx-prose min-w-0 max-w-none">
          <Content components={components} />
        </div>
      ),
    };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Failed to compile MDX preview.",
    };
  }
}
