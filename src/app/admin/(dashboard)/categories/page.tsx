import { TaxonomyManager } from "@/components/admin/taxonomy-manager";
import { getAdminCategories } from "@/lib/admin/queries";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="type-headline-large text-on-surface">Categories</h1>
        <p className="type-body-medium mt-1 text-on-surface-variant">
          Organize blog articles into top-level editorial categories.
        </p>
      </header>

      <TaxonomyManager
        kind="categories"
        singularLabel="Category"
        pluralLabel="Categories"
        initialItems={categories}
      />
    </div>
  );
}
