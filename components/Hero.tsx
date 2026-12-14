import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { imageUrl } from "@/lib/media";
import { getPopularPosters } from "@/lib/tmdb";

const POSTER_COUNT = 36;

const wallClass =
  "grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-9 lg:gap-5";

function shuffle<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

async function PosterWall() {
  // A new random set for every request.
  await connection();

  let posters: string[];
  try {
    posters = shuffle(await getPopularPosters()).slice(0, POSTER_COUNT);
  } catch (error) {
    // The wall is decorative: without it the hero still works.
    console.error(error);
    return null;
  }

  return (
    <div className={wallClass}>
      {posters.map((path) => (
        <div
          key={path}
          className="relative aspect-square overflow-hidden rounded-xl"
        >
          <Image
            src={imageUrl(path, "w342")}
            alt=""
            fill
            sizes="25vw"
            loading="eager"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}

function WallSkeleton() {
  return (
    <div className={wallClass}>
      {Array.from({ length: POSTER_COUNT }, (_, i) => (
        <div
          key={i}
          className="aspect-square rounded-xl bg-line motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}

export function Hero() {
  return (
    // Pulled up so that the header lies over the posters.
    <section className="-mt-(--header-height)">
      <div
        aria-hidden
        className="relative h-104 overflow-hidden px-3 pt-3 md:h-136 lg:h-160"
      >
        <Suspense fallback={<WallSkeleton />}>
          <PosterWall />
        </Suspense>
        <div className="absolute inset-0 bg-linear-to-b from-background via-background/20 via-45% to-background" />
      </div>
      <div className="page-container relative -mt-12 text-center">
        <h1 className="text-3xl font-bold md:text-5xl">
          Find your next favorite movie
        </h1>
        <p className="mx-auto mt-4 max-w-3xl text-muted md:text-lg">
          Browse movies by genre, check ratings, read descriptions and see who
          is in the cast. Start with the all-time top 10 or search for a title
          you already have in mind.
        </p>
        <Link
          href="/catalog"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3.5 font-semibold text-white transition-opacity hover:opacity-90"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden
            className="size-5"
          >
            <path d="M7 4.5v15l12-7.5z" />
          </svg>
          Browse the catalog
        </Link>
      </div>
    </section>
  );
}
