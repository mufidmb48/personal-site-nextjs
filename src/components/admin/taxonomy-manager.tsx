"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  IconButton,
  Input,
} from "@/components/ui";
import type { AdminTaxonomyItem } from "@/lib/admin/queries";
import { slugify } from "@/lib/admin/slug";
import {
  createTaxonomyAction,
  deleteTaxonomyAction,
  updateTaxonomyAction,
  type TaxonomyKind,
} from "@/lib/admin/taxonomy-actions";

export interface TaxonomyManagerProps {
  kind: TaxonomyKind;
  singularLabel: string;
  pluralLabel: string;
  initialItems: AdminTaxonomyItem[];
}

export function TaxonomyManager({
  kind,
  singularLabel,
  pluralLabel,
  initialItems,
}: TaxonomyManagerProps) {
  const [items, setItems] = useState<AdminTaxonomyItem[]>(initialItems);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [isCreating, startCreate] = useTransition();

  const [editing, setEditing] = useState<AdminTaxonomyItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [isUpdating, startUpdate] = useTransition();

  const [deleting, setDeleting] = useState<AdminTaxonomyItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  };

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();
    setCreateError(null);

    startCreate(async () => {
      const result = await createTaxonomyAction(kind, name, slug);
      if (result.error || !result.item) {
        setCreateError(result.error ?? `Failed to create ${singularLabel}.`);
        return;
      }
      setItems((prev) =>
        [...prev, result.item!].sort((a, b) => a.name.localeCompare(b.name)),
      );
      setName("");
      setSlug("");
      setSlugTouched(false);
    });
  };

  const handleUpdate = () => {
    if (!editing) return;
    setEditError(null);

    startUpdate(async () => {
      const result = await updateTaxonomyAction(
        kind,
        editing.id,
        editName,
        editSlug,
      );
      if (result.error || !result.item) {
        setEditError(result.error ?? `Failed to update ${singularLabel}.`);
        return;
      }
      setItems((prev) =>
        prev
          .map((item) =>
            item.id === editing.id
              ? { ...result.item!, postCount: item.postCount }
              : item,
          )
          .sort((a, b) => a.name.localeCompare(b.name)),
      );
      setEditing(null);
    });
  };

  const handleDelete = () => {
    if (!deleting) return;
    setDeleteError(null);

    startDelete(async () => {
      const result = await deleteTaxonomyAction(kind, deleting.id);
      if (result.error) {
        setDeleteError(result.error);
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== deleting.id));
      setDeleting(null);
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Create Form */}
      <Card variant="outlined" shape="xl" padding="lg" className="lg:col-span-4 h-fit">
        <CardHeader>
          <CardTitle>Add {singularLabel}</CardTitle>
          <CardDescription>
            Create a new {singularLabel.toLowerCase()} for blog articles.
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-4">
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            {createError && (
              <p role="alert" className="type-body-small text-error">
                {createError}
              </p>
            )}

            <Input
              label="Name"
              placeholder={`e.g. Design Systems`}
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              required
            />

            <Input
              label="Slug"
              placeholder="e.g. design-systems"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              required
            />

            <Button
              type="submit"
              variant="filled"
              loading={isCreating}
              leadingIcon={<Plus size={18} strokeWidth={2} />}
            >
              Create {singularLabel}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Existing List */}
      <Card variant="elevated" shape="xl" padding="lg" className="lg:col-span-8">
        <CardHeader>
          <CardTitle>
            {pluralLabel} ({items.length})
          </CardTitle>
          <CardDescription>
            Unused {pluralLabel.toLowerCase()} can be deleted. Items linked to
            posts must be unassigned first.
          </CardDescription>
        </CardHeader>

        <CardContent className="mt-4">
          {items.length === 0 ? (
            <p className="type-body-medium py-8 text-center text-on-surface-variant">
              No {pluralLabel.toLowerCase()} created yet.
            </p>
          ) : (
            <ul className="divide-y divide-outline-variant/60">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="type-title-small truncate text-on-surface">
                      {item.name}
                    </p>
                    <p className="type-body-small truncate text-on-surface-variant">
                      /{item.slug} · {item.postCount} post
                      {item.postCount === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <IconButton
                      variant="standard"
                      size="sm"
                      aria-label={`Edit ${item.name}`}
                      onClick={() => {
                        setEditing(item);
                        setEditName(item.name);
                        setEditSlug(item.slug);
                        setEditError(null);
                      }}
                    >
                      <Pencil size={16} strokeWidth={1.8} />
                    </IconButton>

                    <IconButton
                      variant="standard"
                      size="sm"
                      aria-label={`Delete ${item.name}`}
                      onClick={() => {
                        setDeleting(item);
                        setDeleteError(null);
                      }}
                      className="text-error"
                    >
                      <Trash2 size={16} strokeWidth={1.8} />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        size="sm"
      >
        <DialogHeader>
          <DialogTitle>Edit {singularLabel}</DialogTitle>
          <DialogDescription>
            Update the name or URL slug for {editing?.name}.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          {editError && (
            <p role="alert" className="type-body-small text-error">
              {editError}
            </p>
          )}
          <Input
            label="Name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            required
          />
          <Input
            label="Slug"
            value={editSlug}
            onChange={(e) => setEditSlug(e.target.value)}
            required
          />
        </DialogBody>
        <DialogFooter>
          <Button variant="text" onClick={() => setEditing(null)}>
            Cancel
          </Button>
          <Button variant="filled" loading={isUpdating} onClick={handleUpdate}>
            Save changes
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        size="sm"
      >
        <DialogHeader>
          <DialogTitle>Delete {singularLabel}?</DialogTitle>
          <DialogDescription>
            {deleting && deleting.postCount > 0
              ? `"${deleting.name}" is currently used by ${deleting.postCount} post(s). Reassign or untag those posts before deleting.`
              : `Are you sure you want to delete "${deleting?.name}"?`}
          </DialogDescription>
        </DialogHeader>
        {deleteError && (
          <DialogBody>
            <p role="alert" className="type-body-small text-error">
              {deleteError}
            </p>
          </DialogBody>
        )}
        <DialogFooter>
          <Button variant="text" onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button
            variant="filled"
            loading={isDeleting}
            disabled={Boolean(deleting && deleting.postCount > 0)}
            onClick={handleDelete}
            className="bg-error text-on-error"
          >
            Delete
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
