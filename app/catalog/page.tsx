import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CatalogFilters } from "@/components/CatalogFilters";
import { CatalogSortSelect } from "@/components/CatalogSort";
import { MediaGrid } from "@/components/MediaGrid";
import { Pagination } from "@/components/Pagination";
import { SectionError } from "@/components/SectionError";
import { GridSkeleton } from "@/components/Skeletons";
import {
  type Catalog,
  CATALOG_LISTS,
  type CatalogList,
  type MediaType,
  MIN_VOTES_TO_RANK,
} from "@/lib/media";
import {
  catalogUrl,
  defaultSort,
  needsMinVotes,
  parseCatalog,
  type RawSearchParams,
  withType,
} from "@/lib/search-params";
import {
  getCatalog,
  getCertifications,
  getGenres,
  getLanguages,
} from "@/lib/tmdb";

type SearchParams = Promise<RawSearchParams>;

/** TMDB stops counting here. */
const MAX_TOTAL = 20_000;

export const metadata: Metadata = { title: "Movies & TV Shows" };

function Tabs({
  label,
  tabs,
}: {
  label: string;
  tabs: { name: string; href: string; active: boolean }[];
}) {
  return (
    <nav
      aria-label={label}
      className="flex flex-wrap gap-1 rounded-xl border border-line bg-background p-1.5"
    >
      {tabs.map(({ name, href, active }) => (
        <Link
          key={name}
          href={href}
          scroll={false}
          aria-current={active ? "page" : undefined}
          className={`rounded-lg px-4 py-2 transition-colors ${
            active
              ? "bg-accent font-medium text-white"
              : "text-muted hover:text-foreground"
          }`}
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}

async function Results({ catalog }: { catalog: Catalog }) {
  await connection();

  // Caught here, because app/error.tsx would replace the whole page and stay
  // until the pathname changes.
  let results;
  try {
    results = await getCatalog(catalog);
  } catch (error) {
    console.error(error);
    return (
      <SectionError>
        Could not load the results. Please refresh the page later.
      </SectionError>
    );
  }
  const { items, page, totalPages, total } = results;

  if (items.length === 0) {
    return (
      <p role="status" className="text-muted">
        Nothing found. Try fewer filters or another list.
      </p>
    );
  }
  return (
    <>
      <p className="mb-6 text-muted">
        Found: {total > MAX_TOTAL && "more than "}
        {Math.min(total, MAX_TOTAL).toLocaleString("en-US")}
        {needsMinVotes(catalog) &&
          ` (only titles with at least ${MIN_VOTES_TO_RANK} votes)`}
      </p>
      <MediaGrid items={items} />
      <Pagination
        page={page}
        totalPages={totalPages}
        getHref={(target) => catalogUrl({ ...catalog, page: target })}
      />
    </>
  );
}

function rangeError({ from, to, minRuntime, maxRuntime }: Catalog) {
  if (from && to && Number(from) > Number(to)) {
    return "“Year from” must not be later than “Year to”.";
  }
  if (minRuntime && maxRuntime && Number(minRuntime) > Number(maxRuntime)) {
    return "“Minutes from” must not be more than “Minutes to”.";
  }
  return null;
}

/** The catalog works without these options, so it must not fail with them. */
async function optional<T>(options: Promise<T[]>): Promise<T[]> {
  try {
    return await options;
  } catch (error) {
    console.error(error);
    return [];
  }
}

async function CatalogContent({ searchParams }: { searchParams: SearchParams }) {
  // The URL is known only at request time, so the build does not need TMDB.
  const catalog = parseCatalog(await searchParams);
  const { type, list } = catalog;
  const [genres, languages, certifications] = await Promise.all([
    optional(getGenres(type)),
    optional(getLanguages()),
    type === "movie" ? optional(getCertifications()) : [],
  ]);
  const error = rangeError(catalog);
  const types: Record<MediaType, string> = { movie: "Movies", tv: "TV shows" };
  const lists = Object.entries(CATALOG_LISTS[type]) as [CatalogList, string][];

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Tabs
          label="Type"
          tabs={(Object.keys(types) as MediaType[]).map((value) => ({
            name: types[value],
            href: catalogUrl(withType(catalog, value)),
            active: value === type,
          }))}
        />
        <Tabs
          label="Lists"
          tabs={lists.map(([value, name]) => ({
            name,
            href: catalogUrl({
              ...catalog,
              list: value,
              sort: defaultSort(value),
              page: 1,
            }),
            active: value === list,
          }))}
        />
        <div className="xl:ml-auto">
          <CatalogSortSelect catalog={catalog} />
        </div>
      </div>

      {/* The key refills the form when the applied filters change, but keeps
          unfinished changes when only the list or the sorting does. */}
      <CatalogFilters
        key={catalogUrl({
          ...catalog,
          list: "newest",
          sort: "date.desc",
          page: 1,
        })}
        catalog={catalog}
        genres={genres}
        languages={languages}
        certifications={certifications}
        open={error !== null}
      />

      <section aria-label="Results" className="mt-8">
        {error ? (
          <p role="alert">{error}</p>
        ) : (
          <Suspense key={catalogUrl(catalog)} fallback={<GridSkeleton />}>
            <Results catalog={catalog} />
          </Suspense>
        )}
      </section>
    </>
  );
}

export default function CatalogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="page-container py-8">
      <h1 className="mb-6 text-3xl font-bold md:text-4xl">
        Movies &amp; TV Shows
      </h1>
      <Suspense fallback={<GridSkeleton />}>
        <CatalogContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
