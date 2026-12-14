export type MediaType = "movie" | "tv";

export type MediaItem = {
  id: number;
  type: MediaType;
  title: string;
  year: string | null;
  rating: number | null;
  overview: string;
  posterPath: string | null;
};

export type CastMember = {
  id: number;
  name: string;
  character: string;
  photoPath: string | null;
};

export type TopMovie = MediaItem & { cast: string[] };

export type MediaDetails = MediaItem & {
  backdropPath: string | null;
  genres: string[];
  cast: CastMember[];
  /** Directors of a movie, creators of a TV show. */
  creators: string[];
  /** In minutes, only for movies. */
  runtime: number | null;
  /** Only for TV shows. */
  seasons: number | null;
};

export type Genre = { id: number; name: string };

export type Person = { id: number; name: string };

export type AdvancedSearch = {
  type: MediaType;
  /** TMDB cannot combine a title with the other filters. */
  by: "title" | "filters";
  title: string;
  year: string;
  actor: string;
  director: string;
  genres: string[];
  from: string;
  to: string;
  rating: string;
  page: number;
};

export type AdvancedResults = {
  items: MediaItem[];
  page: number;
  totalPages: number;
  total: number;
  actor: Person | null;
  director: Person | null;
  /** Names that TMDB does not know. */
  unknownPeople: string[];
};

type ImageSize = "w185" | "w342" | "w500" | "w1280";

/** TMDB rejects longer search queries. */
export const MAX_QUERY_LENGTH = 500;

export const MIN_YEAR = 1870;
export const MAX_YEAR = 2100;

/** TMDB rejects higher page numbers, even when it reports more pages. */
export const MAX_PAGE = 500;

export function imageUrl(path: string, size: ImageSize) {
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function formatRating(rating: number | null) {
  return rating === null ? "N/A" : rating.toFixed(1);
}

/** 148 is "2h 28m". */
export function formatRuntime(runtime: number | null) {
  if (!runtime) return null;
  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;
  return [hours && `${hours}h`, minutes && `${minutes}m`]
    .filter(Boolean)
    .join(" ");
}

export function formatSeasons(seasons: number | null) {
  return seasons ? String(seasons) : null;
}

export function creatorsLabel({
  type,
  creators,
}: Pick<MediaDetails, "type" | "creators">) {
  if (type === "tv") return "Created by";
  return creators.length > 1 ? "Directors" : "Director";
}
