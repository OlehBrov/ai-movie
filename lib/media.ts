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
};

export type Genre = { id: number; name: string };

type ImageSize = "w185" | "w342" | "w500" | "w1280";

/** TMDB rejects longer search queries. */
export const MAX_QUERY_LENGTH = 500;

export function imageUrl(path: string, size: ImageSize) {
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function formatRating(rating: number | null) {
  return rating === null ? "N/A" : rating.toFixed(1);
}
