import Link from "next/link";
import { connection } from "next/server";
import type { TopMovie } from "@/lib/media";
import { getTopRated } from "@/lib/tmdb";
import { RatingBadge, YearBadge } from "./Badges";
import { InfoButton } from "./InfoButton";
import { Poster } from "./Poster";
import { SectionError } from "./SectionError";

export async function TopRated() {
  await connection();

  let movies: TopMovie[];
  try {
    movies = await getTopRated();
  } catch (error) {
    console.error(error);
    return (
      <SectionError>
        Could not load the top 10. Please refresh the page later.
      </SectionError>
    );
  }

  return (
    <ol className="grid gap-5 lg:grid-cols-2">
      {movies.map((movie, index) => (
        <li key={movie.id} className="relative">
          <Link
            href={`/movie/${movie.id}`}
            className="flex h-full gap-4 rounded-xl border border-line bg-card p-3 transition-colors hover:border-accent md:gap-6 md:p-4"
          >
            <div className="relative aspect-2/3 w-28 shrink-0 self-start overflow-hidden rounded-lg md:w-40">
              <Poster path={movie.posterPath} title={movie.title} />
            </div>
            <div className="min-w-0">
              <span className="inline-block rounded bg-accent px-2.5 py-1 text-sm font-semibold text-white">
                #{index + 1}
              </span>
              <h3 className="mt-2 text-lg font-semibold md:text-xl">
                {movie.title}
              </h3>
              <div className="mt-2 flex gap-2">
                <YearBadge year={movie.year} />
                <RatingBadge rating={movie.rating} />
              </div>
              <p className="mt-3 line-clamp-3 text-sm text-muted md:text-base">
                {movie.overview || "No description available."}
              </p>
              {movie.cast.length > 0 && (
                <p className="mt-3 text-sm">
                  <span className="text-muted">Cast: </span>
                  {movie.cast.join(", ")}
                </p>
              )}
            </div>
          </Link>
          <InfoButton type="movie" id={movie.id} title={movie.title} />
        </li>
      ))}
    </ol>
  );
}
