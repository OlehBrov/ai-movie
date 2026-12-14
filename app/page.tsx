import { Suspense } from "react";
import { GenreSection } from "@/components/GenreSection";
import { Hero } from "@/components/Hero";
import { GenreSkeleton, TopRatedSkeleton } from "@/components/Skeletons";
import { TopRated } from "@/components/TopRated";

export default function HomePage() {
  return (
    <>
      <Hero />
      <section className="page-container mt-20">
        <h2 className="mb-6 text-2xl font-bold md:text-4xl">
          Explore movies by category
        </h2>
        <Suspense fallback={<GenreSkeleton />}>
          <GenreSection />
        </Suspense>
      </section>
      <section className="page-container mt-20">
        <h2 className="mb-6 text-2xl font-bold md:text-4xl">
          Top 10 rated movies
        </h2>
        <Suspense fallback={<TopRatedSkeleton />}>
          <TopRated />
        </Suspense>
      </section>
    </>
  );
}
