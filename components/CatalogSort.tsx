"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import { type Catalog, CATALOG_SORTS, type CatalogSort } from "@/lib/media";
import { catalogUrl } from "@/lib/search-params";

export function CatalogSortSelect({ catalog }: { catalog: Catalog }) {
  const router = useRouter();
  // Shows the choice at once, while the page is still loading.
  const [sort, setSort] = useOptimistic(catalog.sort);

  return (
    <label className="flex items-center gap-3">
      <span className="shrink-0 text-muted">Sort by</span>
      <select
        value={sort}
        onChange={(event) => {
          const next = event.target.value as CatalogSort;
          startTransition(() => {
            setSort(next);
            router.push(catalogUrl({ ...catalog, sort: next, page: 1 }), {
              scroll: false,
            });
          });
        }}
        className="rounded-lg border border-line bg-card px-4 py-2.5"
      >
        {Object.entries(CATALOG_SORTS[catalog.type]).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
