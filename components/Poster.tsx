import Image from "next/image";
import { imageUrl } from "@/lib/media";

/** The parent must be positioned and have a size. */
export function Poster({
  path,
  title,
  size = "w342",
}: {
  path: string | null;
  title: string;
  size?: "w185" | "w342" | "w500";
}) {
  if (!path) {
    return (
      <div className="flex size-full items-center justify-center bg-line p-3 text-center text-sm text-muted">
        No image
      </div>
    );
  }
  return (
    <Image
      src={imageUrl(path, size)}
      alt={title}
      fill
      sizes="100vw"
      className="object-cover"
    />
  );
}
