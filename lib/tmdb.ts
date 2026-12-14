import "server-only";
import { cacheLife } from "next/cache";
import {
  type AdvancedResults,
  type AdvancedSearch,
  type Catalog,
  type CatalogList,
  type CatalogSort,
  type Genre,
  type Language,
  MAX_PAGE,
  type MediaDetails,
  type MediaItem,
  type MediaType,
  MIN_VOTES_TO_RANK,
  type Person,
  type TopMovie,
} from "./media";
import { needsMinVotes } from "./search-params";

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
  credits: { cast: RawCast[]; crew: { name: string; job: string }[] };
  runtime?: number | null;
  created_by?: { name: string }[];
  number_of_seasons?: number | null;
};

type RawList = {
  results: RawMedia[];
  total_pages: number;
  total_results: number;
};

type RawPerson = Person & {
  known_for_department?: string;
  popularity?: number;
};

type RawCredit = RawMedia & {
  adult?: boolean;
  video?: boolean;
  genre_ids?: number[];
  popularity?: number;
  job?: string;
};

type RawCredits = { cast: RawCredit[]; crew: RawCredit[] };

const PAGE_SIZE = 20;
const SEARCH_LIMIT = 20;
const MAX_SEARCH_PAGES = 3;
const MIN_MOVIES_FOR_VAGUE_NAME = 5;
const MAX_PEOPLE_TO_CHECK = 5;

/** Letters that Unicode does not split into a base letter and an accent. */
const PLAIN_LETTERS: Record<string, string> = {
  ł: "l",
  ø: "o",
  đ: "d",
  ð: "d",
  ħ: "h",
  ı: "i",
  þ: "th",
  ß: "ss",
  æ: "ae",
  œ: "oe",
};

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

export async function getGenres(type: MediaType = "movie"): Promise<Genre[]> {
  const data = await tmdb<{ genres: Genre[] }>(`/genre/${type}/list`);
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

/** Plain lowercase words: "J.K. Simmons" is ["jk", "simmons"]. */
function nameWords(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\p{M}.'’‘ʼ`´]/gu, "")
    .replace(/[łøđðħıþßæœ]/g, (letter) => PLAIN_LETTERS[letter])
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function isFullName(person: Person, name: string) {
  const words = nameWords(name);
  // Joined, so that "J. K. Simmons" equals "JK Simmons". One word is always
  // treated as a part: "denzel" means Denzel Washington, not just "Denzel".
  return (
    words.length > 1 && nameWords(person.name).join("") === words.join("")
  );
}

/**
 * The people who match the name best, the most popular first: those with
 * exactly this name, otherwise those whose name contains every typed word.
 * Without "strict" also those TMDB knows by another name, such as "The Rock".
 */
async function findPeople(name: string, strict: boolean): Promise<RawPerson[]> {
  const data = await tmdb<{ results: RawPerson[] }>("/search/person", {
    query: name,
    include_adult: "false",
  });
  const people = [...(data?.results ?? [])].sort(
    (a, b) => (b.popularity ?? 0) - (a.popularity ?? 0),
  );

  const exact = people.filter((person) => isFullName(person, name));
  if (exact.length > 0) return exact;

  // TMDB also finds people by translated names but returns the English one,
  // so a name in another alphabet cannot be compared word by word.
  if (/\p{L}/u.test(name) && !/\p{Script=Latin}/u.test(name)) return people;
  const words = nameWords(name);
  const matching = people.filter((person) => {
    const personWords = nameWords(person.name);
    return words.every((word) => personWords.includes(word));
  });
  return strict || matching.length > 0 ? matching : people;
}

const isActor = (person: RawPerson) =>
  person.known_for_department === "Acting";

async function findActor(name: string): Promise<Person | null> {
  const people = await findPeople(name, false);
  return people.find(isActor) ?? people[0] ?? null;
}

/** Many directors are better known as actors, so their credits decide. */
async function findDirector(name: string): Promise<Person | null> {
  const people = (await findPeople(name, false)).slice(0, MAX_PEOPLE_TO_CHECK);
  const directed = await Promise.all(
    people.map(async (person) => {
      const { crew } = await getCredits(person);
      return crew.filter((movie) => movie.job === "Director").length;
    }),
  );
  return people[directed.indexOf(Math.max(...directed))] ?? null;
}

/** Most popular movies of the actor whose name matches the search text. */
export async function searchActorMovies(
  query: string,
): Promise<{ actor: Person; movies: MediaItem[] } | null> {
  const actors = (await findPeople(query, true)).filter(isActor);
  for (const actor of actors.slice(0, MAX_PEOPLE_TO_CHECK)) {
    const movies = await tmdbList("/discover/movie", {
      with_cast: String(actor.id),
      sort_by: "popularity.desc",
      include_adult: "false",
    });
    // Title searches such as "friends" or "titanic" also match obscure people,
    // so a part of a name must lead to an established actor.
    if (
      isFullName(actor, query) ||
      movies.length >= MIN_MOVIES_FOR_VAGUE_NAME
    ) {
      return {
        actor,
        movies: movies.map((movie) => toMediaItem(movie, "movie")),
      };
    }
  }
  return null;
}

type ResultPage = Pick<
  AdvancedResults,
  "items" | "page" | "totalPages" | "total"
>;

async function tmdbPage(
  path: string,
  type: MediaType,
  page: number,
  params: Record<string, string>,
): Promise<ResultPage> {
  const data = await tmdb<RawList>(path, {
    ...params,
    include_adult: "false",
    page: String(page),
  });
  if (!data) throw new Error(`TMDB ${path} was not found`);
  const totalPages = Math.min(data.total_pages, MAX_PAGE);
  // The page number comes from the URL and may be past the end.
  if (totalPages > 0 && page > totalPages) {
    return tmdbPage(path, type, totalPages, params);
  }
  return {
    items: data.results.map((raw) => toMediaItem(raw, type)),
    page,
    totalPages,
    total: data.total_results,
  };
}

async function getCredits(person: Person): Promise<RawCredits> {
  const credits = await tmdb<RawCredits>(`/person/${person.id}/movie_credits`);
  return credits ?? { cast: [], crew: [] };
}

/**
 * The with_crew filter of TMDB matches any job, so the movies come from the
 * director's credits and the other filters are applied here.
 */
async function directedMovies(
  director: Person,
  actor: Person | null,
  { genres, from, to, rating, page }: AdvancedSearch,
): Promise<ResultPage> {
  const [directorCredits, actorCredits] = await Promise.all([
    getCredits(director),
    actor && getCredits(actor),
  ]);
  const actorMovies =
    actorCredits && new Set(actorCredits.cast.map((movie) => movie.id));

  const movies = new Map<number, RawCredit>();
  for (const movie of directorCredits.crew) {
    const year = movie.release_date?.slice(0, 4) ?? "";
    if (
      movie.job === "Director" &&
      // Discover leaves these out as well.
      !movie.adult &&
      !movie.video &&
      (!actorMovies || actorMovies.has(movie.id)) &&
      genres.every((genre) => movie.genre_ids?.includes(Number(genre))) &&
      (!from || year >= from) &&
      (!to || (year !== "" && year <= to)) &&
      (!rating || (movie.vote_average ?? 0) >= Number(rating))
    ) {
      movies.set(movie.id, movie);
    }
  }

  const sorted = [...movies.values()].sort(
    (a, b) => (b.popularity ?? 0) - (a.popularity ?? 0),
  );
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const current = Math.max(1, Math.min(page, totalPages));
  return {
    items: sorted
      .slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
      .map((movie) => toMediaItem(movie, "movie")),
    page: current,
    totalPages,
    total: sorted.length,
  };
}

function discover(actor: Person | null, search: AdvancedSearch) {
  const { type, genres, from, to, rating, page } = search;
  const date = type === "movie" ? "primary_release_date" : "first_air_date";
  return tmdbPage(`/discover/${type}`, type, page, {
    sort_by: "popularity.desc",
    ...(actor && { with_cast: String(actor.id) }),
    // A comma means that a title must have every genre.
    ...(genres.length > 0 && { with_genres: genres.join(",") }),
    ...(from && { [`${date}.gte`]: `${from}-01-01` }),
    ...(to && { [`${date}.lte`]: `${to}-12-31` }),
    ...(rating && { "vote_average.gte": rating }),
  });
}

export async function advancedSearch(
  search: AdvancedSearch,
): Promise<AdvancedResults> {
  const { type, by, title, year } = search;
  const nobody = { actor: null, director: null, unknownPeople: [] };

  if (by === "title") {
    const yearParam =
      type === "movie" ? "primary_release_year" : "first_air_date_year";
    const results = await tmdbPage(`/search/${type}`, type, search.page, {
      query: title,
      ...(year && { [yearParam]: year }),
    });
    return { ...results, ...nobody };
  }

  const [actor, director] = await Promise.all([
    search.actor ? findActor(search.actor) : null,
    search.director ? findDirector(search.director) : null,
  ]);
  const unknownPeople = [
    ...(search.actor && !actor ? [search.actor] : []),
    ...(search.director && !director ? [search.director] : []),
  ];
  if (unknownPeople.length > 0) {
    return {
      ...nobody,
      items: [],
      page: 1,
      totalPages: 0,
      total: 0,
      unknownPeople,
    };
  }

  const results = director
    ? await directedMovies(director, actor, search)
    : await discover(actor, search);
  return { ...results, actor, director, unknownPeople };
}

const isoDay = (date: Date) => date.toISOString().slice(0, 10);

function dayFromToday({ days = 0, months = 0 }) {
  const date = new Date();
  const day = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + months);
  // February 31 becomes March 3, so go back to the last day of February.
  if (date.getUTCDate() !== day) date.setUTCDate(0);
  date.setUTCDate(date.getUTCDate() + days);
  return isoDay(date);
}

/** TMDB chooses these dates itself, so they come from its own list. */
async function theatricalDates(list: "now_playing" | "upcoming") {
  const data = await tmdb<{ dates: { minimum: string; maximum: string } }>(
    `/movie/${list}`,
  );
  if (!data) throw new Error(`TMDB /movie/${list} was not found`);
  return {
    with_release_type: "2|3",
    "release_date.gte": data.dates.minimum,
    "release_date.lte": data.dates.maximum,
  };
}

/** The lists of TMDB accept no filters, but each one is a discover request. */
async function listParams(
  list: CatalogList,
): Promise<Record<string, string>> {
  switch (list) {
    case "now_playing":
    case "upcoming":
      return theatricalDates(list);
    case "airing_today":
      return { "air_date.gte": dayFromToday({}), "air_date.lte": dayFromToday({}) };
    case "on_the_air":
      return {
        "air_date.gte": dayFromToday({}),
        "air_date.lte": dayFromToday({ days: 7 }),
      };
    default:
      return {};
  }
}

/** First release or first air dates. */
function catalogDates({ list, sort, from, to }: Catalog) {
  const first = from && `${from}-01-01`;
  const last = to && `${to}-12-31`;
  const today = dayFromToday({});
  if (list !== "newest") {
    // Otherwise "Newest first" starts with titles announced for years ahead.
    // Future years are shown only to those who choose them.
    const released =
      (list === "popular" || list === "top_rated") &&
      sort === "date.desc" &&
      !to &&
      first <= today;
    return { first, last: released ? today : last };
  }
  return {
    // Chosen years replace the window of three months.
    first: from || to ? first : dayFromToday({ months: -3 }),
    last: last && last < today ? last : today,
  };
}

function catalogVotes(catalog: Catalog) {
  const { type, list, votes } = catalog;
  if (needsMinVotes(catalog)) return MIN_VOTES_TO_RANK;
  if (list !== "top_rated") return votes;
  // The docs say 200 for movies, but only 300 gives the same list as
  // /movie/top_rated.
  return String(Math.max(type === "movie" ? 300 : 200, Number(votes)));
}

function sortParam(type: MediaType, sort: CatalogSort) {
  const [field, direction] = sort.split(".");
  const names: Record<string, string> = {
    date: type === "movie" ? "primary_release_date" : "first_air_date",
    rating: "vote_average",
    votes: "vote_count",
    title: type === "movie" ? "title" : "name",
  };
  return `${names[field] ?? field}.${direction}`;
}

/** Uses the current date, so call it only after connection(). */
export async function getCatalog(catalog: Catalog): Promise<ResultPage> {
  const { type, genres, rating, language, minRuntime, maxRuntime } = catalog;
  const { certification, status, format } = catalog;
  const date = type === "movie" ? "primary_release_date" : "first_air_date";
  const { first, last } = catalogDates(catalog);
  const votes = catalogVotes(catalog);
  return tmdbPage(`/discover/${type}`, type, catalog.page, {
    ...(await listParams(catalog.list)),
    sort_by: sortParam(type, catalog.sort),
    ...(first && { [`${date}.gte`]: first }),
    ...(last && { [`${date}.lte`]: last }),
    ...(genres.length > 0 && { with_genres: genres.join(",") }),
    ...(rating && { "vote_average.gte": rating }),
    ...(votes && { "vote_count.gte": votes }),
    ...(language && { with_original_language: language }),
    // An unknown runtime is 0, so "up to" alone would let it through.
    ...((minRuntime || maxRuntime) && {
      "with_runtime.gte": minRuntime || "1",
    }),
    ...(maxRuntime && { "with_runtime.lte": maxRuntime }),
    ...(certification && { certification, certification_country: "US" }),
    ...(status && { with_status: status }),
    ...(format && { with_type: format }),
  });
}

export async function getLanguages(): Promise<Language[]> {
  const data = await tmdb<{ iso_639_1: string; english_name: string }[]>(
    "/configuration/languages",
  );
  return (data ?? [])
    .map(({ iso_639_1, english_name }) => ({
      code: iso_639_1,
      name: english_name,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
}

/** Age ratings of movies in the USA, from the mildest to the strictest. */
export async function getCertifications(): Promise<string[]> {
  const data = await tmdb<{
    certifications: Record<string, { certification: string; order: number }[]>;
  }>("/certification/movie/list");
  return [...(data?.certifications.US ?? [])]
    .sort((a, b) => a.order - b.order)
    .map(({ certification }) => certification);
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
  const creators =
    type === "tv"
      ? (raw.created_by ?? [])
      : raw.credits.crew.filter((person) => person.job === "Director");
  return {
    ...toMediaItem(raw, type),
    creators: creators.map((person) => person.name),
    // TMDB uses 0 when the runtime is unknown.
    runtime: raw.runtime || null,
    seasons: raw.number_of_seasons || null,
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
