"use client";

import { useEffect, useRef, useState } from "react";
import type { Genre, MediaItem } from "@/lib/media";
import { Icon } from "./Icons";
import { MediaCard } from "./MediaCard";
import { SectionError } from "./SectionError";
import { SliderSkeleton } from "./Skeletons";

type Result = { request: string; movies: MediaItem[] | null };

const START = { page: 0, pages: 1, atStart: true, atEnd: true };

export function GenreSlider({ genres }: { genres: Genre[] }) {
  const [genreId, setGenreId] = useState(genres[0].id);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [position, setPosition] = useState(START);
  const trackRef = useRef<HTMLUListElement>(null);

  // The result belongs to one request, so anything else means "loading".
  const request = `${genreId}:${attempt}`;
  const loading = result?.request !== request;
  const movies = loading ? null : result.movies;

  useEffect(() => {
    // Going back to the genre on screen must not request it again.
    if (!loading) return;
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(`/api/movies?genre=${genreId}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Status ${response.status}`);
        const data: { movies: MediaItem[] } = await response.json();
        setResult({ request, movies: data.movies });
      } catch {
        if (!controller.signal.aborted) setResult({ request, movies: null });
      }
    }

    load();
    return () => controller.abort();
  }, [genreId, request, loading]);

  function updatePosition() {
    const track = trackRef.current;
    if (!track) return;
    const { scrollLeft, scrollWidth, clientWidth } = track;
    const atEnd = scrollLeft + clientWidth >= scrollWidth - 2;
    const pages = Math.max(1, Math.ceil(scrollWidth / clientWidth));
    setPosition({
      // Snapping stops near a page boundary, not exactly on it.
      page: atEnd
        ? pages - 1
        : Math.min(Math.round(scrollLeft / clientWidth), pages - 1),
      pages,
      atStart: scrollLeft <= 2,
      atEnd,
    });
  }

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(updatePosition);
    observer.observe(track);
    return () => observer.disconnect();
  }, [movies]);

  function scrollByPage(direction: 1 | -1) {
    const track = trackRef.current;
    track?.scrollBy({ left: direction * track.clientWidth });
  }

  const { page, pages, atStart, atEnd } = movies?.length ? position : START;
  const arrowClass =
    "rounded-lg border border-line bg-card p-2.5 transition-opacity disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <>
      {/* Phones swipe one row, everything else shows every genre at once. */}
      <div className="mb-8 rounded-xl border border-line bg-surface p-2">
        <div
          role="group"
          aria-label="Genres"
          className="no-scrollbar flex flex-wrap gap-1 phone:flex-nowrap phone:overflow-x-auto phone:mask-r-from-85% phone:pr-12"
        >
          {genres.map((genre) => (
            <button
              key={genre.id}
              type="button"
              aria-pressed={genre.id === genreId}
              onClick={() => setGenreId(genre.id)}
              className="shrink-0 rounded-lg px-4 py-2 phone:px-3 text-muted transition-colors hover:text-foreground aria-pressed:bg-card aria-pressed:font-medium aria-pressed:text-foreground"
            >
              {genre.name}
            </button>
          ))}
        </div>
      </div>

      {loading && <SliderSkeleton />}

      {!loading && !movies && (
        <SectionError>
          <p>Could not load movies.</p>
          <button
            type="button"
            onClick={() => setAttempt(attempt + 1)}
            className="mt-4 rounded-lg bg-accent px-5 py-2.5 font-semibold text-white"
          >
            Retry
          </button>
        </SectionError>
      )}

      {movies?.length === 0 && (
        <p className="py-16 text-center text-muted">
          No movies in this category yet.
        </p>
      )}

      {movies && movies.length > 0 && (
        <ul
          key={genreId}
          ref={trackRef}
          onScroll={updatePosition}
          className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto motion-safe:scroll-smooth"
        >
          {movies.map((movie) => (
            <li key={movie.id} className="w-44 shrink-0 snap-start md:w-60">
              <MediaCard item={movie} />
            </li>
          ))}
        </ul>
      )}

      {(loading || (movies && movies.length > 0)) && (
        <div className="mx-auto mt-6 flex w-fit items-center gap-4 rounded-xl border border-line bg-surface p-2">
          <button
            type="button"
            aria-label="Previous movies"
            disabled={atStart}
            onClick={() => scrollByPage(-1)}
            className={arrowClass}
          >
            <Icon name="left" className="size-5" />
          </button>
          <div aria-hidden className="flex gap-1">
            {Array.from({ length: pages }, (_, i) => (
              <span
                key={i}
                className={`h-0.75 rounded-full transition-all ${i === page ? "w-5 bg-accent" : "w-3 bg-muted/40"}`}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Next movies"
            disabled={atEnd}
            onClick={() => scrollByPage(1)}
            className={arrowClass}
          >
            <Icon name="right" className="size-5" />
          </button>
        </div>
      )}
    </>
  );
}
