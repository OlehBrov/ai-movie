import type { Metadata } from "next";
import { Suspense } from "react";
import { MediaCard } from "@/components/MediaCard";
import { GridSkeleton } from "@/components/Skeletons";
import { MAX_QUERY_LENGTH } from "@/lib/media";
import { searchMedia } from "@/lib/tmdb";

type SearchParams = Promise<{ q?: string | string[] }>;

export const metadata: Metadata = { title: "Search" };

async function Results({ query }: { query: string }) {
  const items = await searchMedia(query);
  if (items.length === 0) {
    return (
      <p className="text-muted">
        Nothing found. Check the spelling or try another title.
      </p>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
      {items.map((item) => (
        <li key={`${item.type}-${item.id}`}>
          <MediaCard item={item} />
        </li>
      ))}
    </ul>
  );
}

async function Search({ searchParams }: { searchParams: SearchParams }) {
  const { q } = await searchParams;
  const query = ((Array.isArray(q) ? q[0] : q) ?? "")
    .trim()
    .slice(0, MAX_QUERY_LENGTH);

  if (!query) {
    return (
      <p className="text-muted">
        Use the search button in the header and type a movie or TV show title.
      </p>
    );
  }
  return (
    <>
      <p className="mb-6 wrap-anywhere text-muted">
        Results for “<span className="text-foreground">{query}</span>”
      </p>
      {/* The key brings the skeleton back for every new query. */}
      <Suspense key={query} fallback={<GridSkeleton />}>
        <Results query={query} />
      </Suspense>
    </>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="page-container py-8">
      <h1 className="mb-4 text-3xl font-bold md:text-4xl">Search</h1>
      <Suspense fallback={<GridSkeleton />}>
        <Search searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
