import Image from "next/image";
import { notFound } from "next/navigation";
import {
  creatorsLabel,
  formatRuntime,
  formatSeasons,
  imageUrl,
  type MediaType,
} from "@/lib/media";
import { getDetails } from "@/lib/tmdb";
import { RatingBadge } from "./Badges";
import { Poster } from "./Poster";

const panelClass = "rounded-xl border border-line bg-card p-5 md:p-8";

export async function MediaDetails({
  type,
  params,
}: {
  type: MediaType;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const media = await getDetails(type, id);
  if (!media) notFound();

  const facts = [
    { label: "Runtime", value: formatRuntime(media.runtime) },
    { label: "Seasons", value: formatSeasons(media.seasons) },
    { label: creatorsLabel(media), value: media.creators.join(", ") },
  ].filter((fact) => fact.value);

  return (
    <article className="page-container">
      <div className="relative flex h-[60vh] min-h-96 items-end justify-center overflow-hidden rounded-xl bg-surface">
        {media.backdropPath && (
          <Image
            src={imageUrl(media.backdropPath, "w1280")}
            alt=""
            fill
            sizes="100vw"
            loading="eager"
            className="object-cover object-top"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/30 to-transparent" />
        <h1 className="relative p-6 text-center text-3xl font-bold md:p-10 md:text-5xl">
          {media.title}
        </h1>
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0 space-y-5">
          <section className={panelClass}>
            <h2 className="text-muted">Description</h2>
            <p className="mt-3 leading-relaxed">
              {media.overview || "No description available."}
            </p>
          </section>

          <section className={panelClass}>
            <h2 className="text-muted">Cast</h2>
            {media.cast.length === 0 ? (
              <p className="mt-3">No cast information available.</p>
            ) : (
              <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-4">
                {media.cast.map((actor) => (
                  <li key={actor.id} className="text-sm">
                    <div className="relative mb-2 aspect-4/5 overflow-hidden rounded-lg">
                      <Poster
                        path={actor.photoPath}
                        title={actor.name}
                        size="w185"
                      />
                    </div>
                    <p className="font-medium">{actor.name}</p>
                    <p className="text-muted">{actor.character}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className={`${panelClass} space-y-6`}>
          <div className="relative mx-auto aspect-2/3 max-w-72 overflow-hidden rounded-lg">
            <Poster path={media.posterPath} title={media.title} size="w500" />
          </div>
          <div>
            <h2 className="text-muted">
              {type === "tv" ? "First aired" : "Released"}
            </h2>
            <p className="mt-2 font-semibold">{media.year ?? "TBA"}</p>
          </div>
          <div>
            <h2 className="mb-2 text-muted">TMDB rating</h2>
            <RatingBadge rating={media.rating} />
          </div>
          {facts.map(({ label, value }) => (
            <div key={label}>
              <h2 className="text-muted">{label}</h2>
              <p className="mt-2 font-semibold">{value}</p>
            </div>
          ))}
          {media.genres.length > 0 && (
            <div>
              <h2 className="text-muted">Genres</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {media.genres.map((genre) => (
                  <li
                    key={genre}
                    className="rounded-lg border border-line bg-background px-3 py-1.5 text-sm"
                  >
                    {genre}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
