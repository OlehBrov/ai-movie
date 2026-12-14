import { formatRating } from "@/lib/media";
import { StarIcon } from "./Icons";

const badge =
  "relative inline-flex items-center gap-1 rounded-full border border-line bg-background px-2.5 py-1 text-sm text-muted";

export function YearBadge({ year }: { year: string | null }) {
  return <span className={badge}>{year ?? "TBA"}</span>;
}

export function RatingBadge({ rating }: { rating: number | null }) {
  return (
    <span className={badge}>
      <StarIcon className="size-4 text-accent" />
      <span className="sr-only">Rating</span>
      {formatRating(rating)}
    </span>
  );
}
