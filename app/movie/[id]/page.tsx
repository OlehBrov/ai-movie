import type { Metadata } from "next";
import { Suspense } from "react";
import { MediaDetails } from "@/components/MediaDetails";
import { DetailsSkeleton } from "@/components/Skeletons";
import { getDetails } from "@/lib/tmdb";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const media = await getDetails("movie", id);
  return { title: media?.title ?? "Not found" };
}

export default function MoviePage({ params }: Props) {
  return (
    <Suspense fallback={<DetailsSkeleton />}>
      <MediaDetails type="movie" params={params} />
    </Suspense>
  );
}
