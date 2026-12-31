import { compile, run } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import { createMdxComponents } from "@/components/blog/mdx-components";

async function compileMdxSource(source: string): Promise<string> {
  "use cache";
  const compiled = await compile(source, {
    outputFormat: "function-body",
    remarkPlugins: [remarkGfm],
    development: false,
  });
  return String(compiled);
}

/**
 * Compiles and renders trusted MDX content on the server.
 * Only trusted repository or administrator-authored MDX may be passed here.
 */
export async function MdxContent({ source }: { source: string }) {
  const compiled = await compileMdxSource(source);

  const mdxModule = await run(compiled, {
    ...runtime,
    baseUrl: import.meta.url,
  });

  const Content = mdxModule.default;
  const components = createMdxComponents();

  return (
    <div className="min-w-0 max-w-none">
      <Content components={components} />
    </div>
  );
}
