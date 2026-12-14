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

export type CatalogList =
  | "newest"
  | "now_playing"
  | "upcoming"
  | "airing_today"
  | "on_the_air"
  | "popular"
  | "top_rated";

export const CATALOG_LISTS: Record<
  MediaType,
  Partial<Record<CatalogList, string>>
> = {
  movie: {
    newest: "Newest",
    now_playing: "Now Playing",
    upcoming: "Upcoming",
    popular: "Popular",
    top_rated: "Top Rated",
  },
  tv: {
    newest: "Newest",
    airing_today: "Airing Today",
    on_the_air: "On The Air",
    popular: "Popular",
    top_rated: "Top Rated",
  },
};

const COMMON_SORTS = {
  "date.desc": "Newest first",
  "date.asc": "Oldest first",
  "popularity.desc": "Most popular",
  "popularity.asc": "Least popular",
  "rating.desc": "Highest rated",
  "rating.asc": "Lowest rated",
  "votes.desc": "Most votes",
  "votes.asc": "Fewest votes",
  "title.asc": "Title A–Z",
  "title.desc": "Title Z–A",
};

const MOVIE_SORTS = {
  ...COMMON_SORTS,
  // No "Lowest revenue": TMDB stores an unknown revenue as 0 and cannot
  // filter it out, so only such movies would be shown.
  "revenue.desc": "Highest revenue",
};

export type CatalogSort = keyof typeof MOVIE_SORTS;

export const CATALOG_SORTS: Record<
  MediaType,
  Partial<Record<CatalogSort, string>>
> = { movie: MOVIE_SORTS, tv: COMMON_SORTS };

/** The numbers are not in the TMDB docs, they were checked on real shows. */
export const TV_STATUSES: Record<string, string> = {
  0: "Returning Series",
  1: "Planned",
  2: "In Production",
  3: "Ended",
  4: "Canceled",
  5: "Pilot",
};

export const TV_FORMATS: Record<string, string> = {
  0: "Documentary",
  1: "News",
  2: "Miniseries",
  3: "Reality",
  4: "Scripted",
  5: "Talk Show",
  6: "Video",
};

/** Without it one vote of 10 is enough to be the highest rated title. */
export const MIN_VOTES_TO_RANK = "10";

/** Choices for the smallest number of votes. */
export const VOTE_COUNTS = ["10", "50", "100", "500", "1000", "5000", "10000"];

export type CatalogFilters = {
  genres: string[];
  from: string;
  to: string;
  rating: string;
  votes: string;
  language: string;
  minRuntime: string;
  maxRuntime: string;
  /** Only for movies. */
  certification: string;
  /** Only for TV shows. */
  status: string;
  /** Only for TV shows. */
  format: string;
};

export type Catalog = CatalogFilters & {
  type: MediaType;
  list: CatalogList;
  sort: CatalogSort;
  page: number;
};

export type Language = { code: string; name: string };

type ImageSize = "w185" | "w342" | "w500" | "w1280";

/** TMDB rejects longer search queries. */
export const MAX_QUERY_LENGTH = 500;

export const MIN_YEAR = 1870;
export const MAX_YEAR = 2100;

/** In minutes. */
export const MAX_RUNTIME = 1000;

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
