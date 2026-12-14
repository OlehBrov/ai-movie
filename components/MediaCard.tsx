import Link from "next/link";
import type { MediaItem } from "@/lib/media";
import { RatingBadge, YearBadge } from "./Badges";
import { InfoButton } from "./InfoButton";
import { Poster } from "./Poster";

export function MediaCard({ item }: { item: MediaItem }) {
  return (
    <div className="relative h-full">
      <Link
        href={`/${item.type}/${item.id}`}
        className="block h-full rounded-xl border border-line bg-card p-3 transition-colors hover:border-accent"
      >
        <div className="relative aspect-2/3 overflow-hidden rounded-lg">
          <Poster path={item.posterPath} title={item.title} />
          {item.type === "tv" && (
            <span className="absolute left-2 top-2 rounded bg-accent px-2 py-0.5 text-xs font-semibold text-white">
              TV
            </span>
          )}
        </div>
        <h3 className="mt-3 truncate font-semibold" title={item.title}>
          {item.title}
        </h3>
        <div className="mt-2 flex justify-between gap-2">
          <YearBadge year={item.year} />
          <RatingBadge rating={item.rating} />
        </div>
      </Link>
      <InfoButton type={item.type} id={item.id} title={item.title} />
    </div>
  );
}
