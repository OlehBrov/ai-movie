"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  creatorsLabel,
  formatRuntime,
  formatSeasons,
  type MediaDetails,
  type MediaItem,
} from "@/lib/media";
import { RatingBadge, YearBadge } from "./Badges";
import { Icon } from "./Icons";
import { Poster } from "./Poster";
import { InfoSkeleton } from "./Skeletons";

type Item = Pick<MediaItem, "id" | "type" | "title">;

type Result = { attempt: number; media: MediaDetails | null };

const CAST_LIMIT = 5;

function Field({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1">{value}</dd>
    </div>
  );
}

/** Shows only what TMDB knows: a field without a value has no label either. */
function Info({ media }: { media: MediaDetails }) {
  return (
    <div className="grid gap-5 sm:grid-cols-[12rem_1fr]">
      <div className="relative aspect-2/3 w-40 self-start overflow-hidden rounded-lg sm:w-full">
        <Poster path={media.posterPath} title={media.title} />
      </div>
      <div className="min-w-0 space-y-4">
        {(media.year || media.rating !== null) && (
          <div className="flex gap-2">
            {media.year && <YearBadge year={media.year} />}
            {media.rating !== null && <RatingBadge rating={media.rating} />}
          </div>
        )}
        <dl className="space-y-4 wrap-anywhere">
          <Field label="Runtime" value={formatRuntime(media.runtime)} />
          <Field label="Seasons" value={formatSeasons(media.seasons)} />
          <Field label="Genres" value={media.genres.join(", ")} />
          <Field
            label={creatorsLabel(media)}
            value={media.creators.join(", ")}
          />
          <Field label="Description" value={media.overview} />
          <Field
            label="Cast"
            value={media.cast
              .slice(0, CAST_LIMIT)
              .map((actor) => actor.name)
              .join(", ")}
          />
        </dl>
      </div>
    </div>
  );
}

function LoadedInfo({ type, id }: Item) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(`/api/details?type=${type}&id=${id}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Status ${response.status}`);
        const data: { media: MediaDetails } = await response.json();
        setResult({ attempt, media: data.media });
      } catch {
        if (!controller.signal.aborted) setResult({ attempt, media: null });
      }
    }

    load();
    return () => controller.abort();
  }, [type, id, attempt]);

  if (result?.attempt !== attempt) return <InfoSkeleton />;
  if (result.media) return <Info media={result.media} />;
  return (
    <div role="alert" className="py-8 text-center text-muted">
      <p>Could not load details.</p>
      <button
        type="button"
        onClick={() => setAttempt(attempt + 1)}
        className="mt-4 rounded-lg border border-line px-5 py-2.5 font-semibold text-foreground"
      >
        Retry
      </button>
    </div>
  );
}

/** Must be next to the card link, not inside it. The parent is positioned. */
export function InfoButton({ type, id, title }: Item) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const titleId = useId();

  // Next.js keeps the page when the user leaves it, so without this the
  // dialog would still be open after "Back".
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Information about ${title}`}
        onClick={() => {
          dialogRef.current?.showModal();
          setOpen(true);
        }}
        className="absolute right-4 top-4 rounded-full border border-line bg-background p-1.5 transition-colors hover:border-accent hover:text-accent"
      >
        <Icon name="info" className="size-5" />
      </button>

      {/* The panel fills the dialog, so only the backdrop hits the dialog. */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onPointerDown={(event) => {
          pressedOutside.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          // Selecting text and releasing the mouse outside must not close it.
          if (pressedOutside.current && event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
        className="m-auto w-full max-w-[min(48rem,calc(100%-2rem))] overflow-hidden rounded-xl border border-line bg-card text-foreground backdrop:bg-black/70"
      >
        {open && (
          <div className="flex max-h-[calc(100dvh-4rem)] flex-col">
            <div className="flex items-start justify-between gap-4 p-5">
              <h2
                id={titleId}
                className="min-w-0 wrap-anywhere text-xl font-bold md:text-2xl"
              >
                {title}
              </h2>
              <button
                type="button"
                autoFocus
                aria-label="Close"
                onClick={() => dialogRef.current?.close()}
                className="shrink-0 rounded-lg border border-line p-1.5 transition-colors hover:border-accent"
              >
                <Icon name="close" className="size-5" />
              </button>
            </div>
            <div className="min-h-0 overflow-y-auto px-5">
              <LoadedInfo type={type} id={id} title={title} />
            </div>
            <div className="p-5">
              <Link
                href={`/${type}/${id}`}
                className="inline-block rounded-lg bg-accent px-6 py-3 font-semibold text-white transition-opacity hover:opacity-90"
              >
                More details
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
