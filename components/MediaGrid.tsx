import type { MediaItem } from "@/lib/media";
import { MediaCard } from "./MediaCard";

export function MediaGrid({ items }: { items: MediaItem[] }) {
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
