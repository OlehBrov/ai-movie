import type { Metadata } from "next";
import { Suspense } from "react";
import { MediaGrid } from "@/components/MediaGrid";
import { GridSkeleton } from "@/components/Skeletons";
import type { MediaItem } from "@/lib/media";
import { type RawSearchParams, readText } from "@/lib/search-params";
import { searchActorMovies, searchMedia } from "@/lib/tmdb";

type SearchParams = Promise<RawSearchParams>;

const headingClass = "mb-5 text-xl font-bold md:text-2xl";

export const metadata: Metadata = { title: "Search" };

function TitleResults({ items }: { items: MediaItem[] }) {
  return (
    <section>
      <h2 className={headingClass}>By title</h2>
      <MediaGrid items={items} />
    </section>
  );
}

async function Results({ query }: { query: string }) {
  const [titles, byActor] = await Promise.all([
    searchMedia(query),
    // Without the actor the movies found by title are still worth showing.
    searchActorMovies(query).catch((error: Error) => {
      console.error(error);
      return error;
    }),
  ]);
  if (byActor instanceof Error) {
    // "Nothing found" would be wrong: half of the search did not run.
    if (titles.length === 0) throw byActor;
    return <TitleResults items={titles} />;
  }
  const actorMovies = byActor?.movies ?? [];

  if (titles.length === 0 && actorMovies.length === 0) {
    return (
      <p role="status" className="text-muted">
        Nothing found. Check the spelling or try another title or actor.
      </p>
    );
  }
  return (
    <div className="space-y-12">
      {titles.length > 0 && <TitleResults items={titles} />}
      {byActor && actorMovies.length > 0 && (
        <section>
          <h2 className={headingClass}>Movies with {byActor.actor.name}</h2>
          <MediaGrid items={actorMovies} />
        </section>
      )}
    </div>
  );
}

async function Search({ searchParams }: { searchParams: SearchParams }) {
  const query = readText((await searchParams).q);

  if (!query) {
    return (
      <p className="text-muted">
        Type a movie title, a TV show title or an actor in the search field
        above.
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
