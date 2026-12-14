import "server-only";
import { cacheLife } from "next/cache";
import type {
  Genre,
  MediaDetails,
  MediaItem,
  MediaType,
  TopMovie,
} from "./media";

type RawMedia = {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  overview?: string;
  poster_path?: string | null;
  vote_average?: number;
};

type RawCast = {
  id: number;
  name: string;
  character?: string;
  profile_path: string | null;
};

type RawDetails = RawMedia & {
  backdrop_path: string | null;
  genres: Genre[];
  credits: { cast: RawCast[] };
};

type RawList = { results: RawMedia[]; total_pages: number };

const SEARCH_LIMIT = 20;
const MAX_SEARCH_PAGES = 3;

/** Returns null when TMDB answers 404, throws on any other failure. */
async function tmdb<T>(
  path: string,
  params: Record<string, string> = {},
): Promise<T | null> {
  "use cache";
  cacheLife("hours");

  const baseUrl = process.env.MOVIES_URL;
  const token = process.env.MOVIES_ACCESS_TOKEN;
  if (!baseUrl || !token) {
    throw new Error("Set MOVIES_URL and MOVIES_ACCESS_TOKEN in .env");
  }

  const query = new URLSearchParams({ language: "en-US", ...params });
  const response = await fetch(
    `${baseUrl.replace(/\/+$/, "")}${path}?${query}`,
    {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
    },
  );

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`TMDB ${path} responded with ${response.status}`);
  }
  return response.json();
}

async function tmdbList(path: string, params?: Record<string, string>) {
  const data = await tmdb<RawList>(path, params);
  if (!data) throw new Error(`TMDB ${path} was not found`);
  return data.results;
}

function toMediaItem(raw: RawMedia, type: MediaType): MediaItem {
  const date = raw.release_date || raw.first_air_date;
  return {
    id: raw.id,
    type,
    title: raw.title ?? raw.name ?? "Untitled",
    year: date ? date.slice(0, 4) : null,
    // TMDB uses 0 for titles nobody has rated yet.
    rating: raw.vote_average || null,
    overview: raw.overview ?? "",
    posterPath: raw.poster_path ?? null,
  };
}

export async function getPopularPosters(): Promise<string[]> {
  const pages = await Promise.all(
    ["1", "2", "3"].map((page) => tmdbList("/movie/popular", { page })),
  );
  const paths = pages.flat().flatMap((movie) => movie.poster_path ?? []);
  return [...new Set(paths)];
}

export async function getGenres(): Promise<Genre[]> {
  const data = await tmdb<{ genres: Genre[] }>("/genre/movie/list");
  return data?.genres ?? [];
}

export async function getMoviesByGenre(genreId: string): Promise<MediaItem[]> {
  const movies = await tmdbList("/discover/movie", {
    with_genres: genreId,
    sort_by: "popularity.desc",
    include_adult: "false",
  });
  return movies.map((movie) => toMediaItem(movie, "movie"));
}

export async function getTopRated(): Promise<TopMovie[]> {
  const movies = (await tmdbList("/movie/top_rated")).slice(0, 10);
  return Promise.all(
    movies.map(async (movie) => {
      // One failed cast request should not hide the whole section.
      const credits = await tmdb<{ cast: RawCast[] }>(
        `/movie/${movie.id}/credits`,
      ).catch((error) => {
        console.error(error);
        return null;
      });
      return {
        ...toMediaItem(movie, "movie"),
        cast: credits?.cast.slice(0, 3).map((actor) => actor.name) ?? [],
      };
    }),
  );
}

export async function searchMedia(query: string): Promise<MediaItem[]> {
  // TMDB mixes people into the results, so one page may hold too few titles.
  const found = new Map<string, MediaItem>();
  let totalPages = 1;
  for (
    let page = 1;
    page <= Math.min(totalPages, MAX_SEARCH_PAGES) && found.size < SEARCH_LIMIT;
    page++
  ) {
    const data = await tmdb<RawList>("/search/multi", {
      query,
      include_adult: "false",
      page: String(page),
    });
    if (!data) break;
    totalPages = data.total_pages;
    for (const raw of data.results) {
      if (raw.media_type === "movie" || raw.media_type === "tv") {
        // The same title can appear on two pages.
        found.set(`${raw.media_type}-${raw.id}`, toMediaItem(raw, raw.media_type));
      }
    }
  }
  return [...found.values()].slice(0, SEARCH_LIMIT);
}

export async function getDetails(
  type: MediaType,
  id: string,
): Promise<MediaDetails | null> {
  if (!/^\d+$/.test(id)) return null;
  const raw = await tmdb<RawDetails>(`/${type}/${id}`, {
    append_to_response: "credits",
  });
  if (!raw) return null;
  return {
    ...toMediaItem(raw, type),
    backdropPath: raw.backdrop_path,
    genres: raw.genres.map((genre) => genre.name),
    cast: raw.credits.cast.slice(0, 16).map((actor) => ({
      id: actor.id,
      name: actor.name,
      character: actor.character ?? "",
      photoPath: actor.profile_path,
    })),
  };
}
