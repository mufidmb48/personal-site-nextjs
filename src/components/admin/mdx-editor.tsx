"use client";

import "@/styles/mdx.css";
import {
  Bold,
  Code2,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  PenLine,
  Quote,
  Table2,
} from "lucide-react";
import Image from "next/image";
import { useRef, useState, useTransition, type ReactNode } from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  IconButton,
} from "@/components/ui";
import { previewMdxAction } from "@/lib/admin/mdx-preview-action";
import type { AdminMediaItem } from "@/lib/admin/queries";
import { cn } from "@/lib/utils/cn";

export interface MdxEditorProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  mediaItems?: AdminMediaItem[];
  onSaveShortcut?: () => void;
  error?: string;
}

export function MdxEditor({
  label = "MDX Content",
  value,
  onChange,
  mediaItems = [],
  onSaveShortcut,
  error,
}: MdxEditorProps) {
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [previewNode, setPreviewNode] = useState<ReactNode>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [isPreviewLoading, startPreview] = useTransition();
  const [mediaDialogOpen, setMediaDialogOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertText = (before: string, after = "", placeholder = "") => {
    const textarea = textareaRef.current;
    if (!textarea) {
      onChange(`${value}${before}${placeholder}${after}`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const next =
      value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);

    window.requestAnimationFrame(() => {
      textarea.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      textarea.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const handleOpenPreview = () => {
    setMode("preview");
    setPreviewError(null);
    startPreview(async () => {
      const res = await previewMdxAction(value);
      if (res.error) {
        setPreviewError(res.error);
        setPreviewNode(null);
      } else {
        setPreviewNode(res.node ?? null);
      }
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b") {
      event.preventDefault();
      insertText("**", "**", "bold text");
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "i") {
      event.preventDefault();
      insertText("*", "*", "italic text");
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      onSaveShortcut?.();
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      insertText("  ");
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="type-label-medium text-on-surface-variant">
          {label} <span className="text-error">*</span>
        </span>

        <div className="inline-flex rounded-full border border-outline-variant bg-surface-container-low p-0.5">
          <button
            type="button"
            onClick={() => setMode("edit")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 type-label-medium transition-colors",
              mode === "edit"
                ? "bg-secondary-container text-on-secondary-container"
                : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            <PenLine size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>Write</span>
          </button>
          <button
            type="button"
            onClick={handleOpenPreview}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 type-label-medium transition-colors",
              mode === "preview"
                ? "bg-secondary-container text-on-secondary-container"
                : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            <Eye size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {mode === "edit" ? (
        <div
          className={cn(
            "overflow-hidden rounded-lg border bg-surface",
            error ? "border-error" : "border-outline",
          )}
        >
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-1 border-b border-outline-variant/70 bg-surface-container-low px-2 py-1.5">
            <IconButton
              variant="standard"
              size="sm"
              aria-label="Insert heading"
              onClick={() => insertText("\n## ", "", "Section heading")}
            >
              <Heading2 size={16} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="standard"
              size="sm"
              aria-label="Bold (Ctrl+B)"
              onClick={() => insertText("**", "**", "bold text")}
            >
              <Bold size={16} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="standard"
              size="sm"
              aria-label="Italic (Ctrl+I)"
              onClick={() => insertText("*", "*", "italic text")}
            >
              <Italic size={16} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="standard"
              size="sm"
              aria-label="Insert link"
              onClick={() => insertText("[", "](https://example.com)", "link text")}
            >
              <Link2 size={16} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="standard"
              size="sm"
              aria-label="Insert list"
              onClick={() => insertText("\n- ", "", "List item")}
            >
              <List size={16} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="standard"
              size="sm"
              aria-label="Insert blockquote"
              onClick={() => insertText("\n> ", "", "Quoted text")}
            >
              <Quote size={16} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="standard"
              size="sm"
              aria-label="Insert code block"
              onClick={() => insertText("\n```ts\n", "\n```\n", "// code")}
            >
              <Code2 size={16} strokeWidth={1.8} />
            </IconButton>
            <IconButton
              variant="standard"
              size="sm"
              aria-label="Insert table"
              onClick={() =>
                insertText(
                  "\n| Column A | Column B |\n| --- | --- |\n| Value 1 | Value 2 |\n",
                )
              }
            >
              <Table2 size={16} strokeWidth={1.8} />
            </IconButton>
            {mediaItems.length > 0 && (
              <IconButton
                variant="standard"
                size="sm"
                aria-label="Insert image from Media Library"
                onClick={() => setMediaDialogOpen(true)}
              >
                <ImagePlus size={16} strokeWidth={1.8} />
              </IconButton>
            )}
          </div>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={18}
            placeholder="Write your MDX article here..."
            className="block w-full resize-y bg-transparent p-4 font-mono text-sm leading-relaxed text-on-surface outline-none placeholder:text-on-surface-variant/60"
          />
        </div>
      ) : (
        <div className="min-h-[24rem] rounded-lg border border-outline-variant bg-surface p-6">
          {isPreviewLoading ? (
            <p className="type-body-medium text-on-surface-variant">
              Compiling MDX preview...
            </p>
          ) : previewError ? (
            <div
              role="alert"
              className="rounded-md border border-error/40 bg-error-container p-4 text-on-error-container"
            >
              <p className="type-title-small">MDX Compilation Error</p>
              <pre className="mt-2 overflow-x-auto font-mono text-xs">
                {previewError}
              </pre>
            </div>
          ) : previewNode ? (
            previewNode
          ) : (
            <p className="type-body-medium text-on-surface-variant">
              Nothing to preview yet. Switch to Write to add MDX content.
            </p>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="type-body-small text-error">
          {error}
        </p>
      )}

      {/* Insert Inline Image Dialog */}
      <Dialog
        open={mediaDialogOpen}
        onOpenChange={setMediaDialogOpen}
        size="lg"
      >
        <DialogHeader>
          <DialogTitle>Insert Image into MDX</DialogTitle>
          <DialogDescription>
            Select an image from your Media Library to insert as Markdown.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {mediaItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  insertText(
                    `\n![${item.altText || item.fileName}](${item.url})\n`,
                  );
                  setMediaDialogOpen(false);
                }}
                className="flex cursor-pointer flex-col overflow-hidden rounded-lg border border-outline-variant text-left transition-colors hover:border-primary"
              >
                <div className="relative aspect-video w-full bg-surface-container-highest">
                  <Image
                    src={item.url}
                    alt={item.altText || item.fileName}
                    fill
                    sizes="240px"
                    className="object-cover"
                  />
                </div>
                <span className="type-label-small truncate px-2.5 py-2 text-on-surface">
                  {item.fileName}
                </span>
              </button>
            ))}
          </div>
        </DialogBody>
        <DialogFooter>
          <Button variant="text" onClick={() => setMediaDialogOpen(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
