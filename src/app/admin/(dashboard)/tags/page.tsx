import { TaxonomyManager } from "@/components/admin/taxonomy-manager";
import { getAdminTags } from "@/lib/admin/queries";

export default async function AdminTagsPage() {
  const tags = await getAdminTags();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="type-headline-large text-on-surface">Tags</h1>
        <p className="type-body-medium mt-1 text-on-surface-variant">
          Manage topic tags attached to blog articles.
        </p>
      </header>

      <TaxonomyManager
        kind="tags"
        singularLabel="Tag"
        pluralLabel="Tags"
        initialItems={tags}
      />
    </div>
  );
}
