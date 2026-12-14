import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdvancedSearchForm } from "@/components/AdvancedSearchForm";
import { MediaGrid } from "@/components/MediaGrid";
import { Pagination } from "@/components/Pagination";
import { SectionError } from "@/components/SectionError";
import { GridSkeleton } from "@/components/Skeletons";
import type { AdvancedSearch, Genre, MediaType } from "@/lib/media";
import {
  advancedSearchUrl,
  isEmptySearch,
  parseAdvancedSearch,
  type RawSearchParams,
} from "@/lib/search-params";
import { advancedSearch, getGenres } from "@/lib/tmdb";

type SearchParams = Promise<RawSearchParams>;

export const metadata: Metadata = { title: "Advanced search" };

async function Results({ search }: { search: AdvancedSearch }) {
  await connection();

  // Caught here, because app/error.tsx would replace the whole page and stay
  // until the pathname changes.
  let results;
  try {
    results = await advancedSearch(search);
  } catch (error) {
    console.error(error);
    return (
      <SectionError>
        Could not load the results. Please refresh the page later.
      </SectionError>
    );
  }
  const { items, page, totalPages, total, actor, director, unknownPeople } =
    results;

  if (unknownPeople.length > 0) {
    return (
      <p role="status" className="wrap-anywhere text-muted">
        Nothing found. TMDB does not know{" "}
        {unknownPeople.map((name) => `“${name}”`).join(" and ")}. Check the
        spelling of the name.
      </p>
    );
  }

  const people = [
    actor && `Actor: ${actor.name}`,
    director && `Director: ${director.name}`,
  ].filter(Boolean);

  return (
    <>
      {people.length > 0 && <p className="mb-2">{people.join(" · ")}</p>}
      {items.length === 0 ? (
        <p role="status" className="text-muted">
          {search.by === "title"
            ? "Nothing found. Check the spelling or remove the year."
            : "Nothing found. Try fewer filters or a wider range of years."}
        </p>
      ) : (
        <>
          <p className="mb-6 text-muted">
            Found: {total.toLocaleString("en-US")}
          </p>
          <MediaGrid items={items} />
          <Pagination
            page={page}
            totalPages={totalPages}
            getHref={(target) => advancedSearchUrl(search, target)}
          />
        </>
      )}
    </>
  );
}

/** The search works without genres, so their failure must not hide the page. */
async function loadGenres(type: MediaType): Promise<Genre[]> {
  try {
    return await getGenres(type);
  } catch (error) {
    console.error(error);
    return [];
  }
}

async function Search({ searchParams }: { searchParams: SearchParams }) {
  // The URL is known only at request time, so the build does not need TMDB.
  const search = parseAdvancedSearch(await searchParams);
  const [movie, tv] = await Promise.all([
    loadGenres("movie"),
    loadGenres("tv"),
  ]);

  return (
    <>
      {/* The key refills the form when the URL changes, e.g. on "Back". */}
      <AdvancedSearchForm
        key={advancedSearchUrl(search, 1)}
        search={search}
        genres={{ movie, tv }}
      />
      <section aria-label="Results" className="mt-8">
        {isEmptySearch(search) ? (
          <p className="text-muted">
            {search.by === "title"
              ? "Enter a title to start the search."
              : "Fill in at least one filter to start the search."}
          </p>
        ) : search.by === "filters" &&
          search.from &&
          search.to &&
          search.from > search.to ? (
          <p role="alert">“Year from” must not be later than “Year to”.</p>
        ) : (
          <Suspense
            key={advancedSearchUrl(search, search.page)}
            fallback={<GridSkeleton />}
          >
            <Results search={search} />
          </Suspense>
        )}
      </section>
    </>
  );
}

export default function AdvancedSearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="page-container py-8">
      <h1 className="mb-6 text-3xl font-bold md:text-4xl">Advanced search</h1>
      <Suspense fallback={<GridSkeleton />}>
        <Search searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
