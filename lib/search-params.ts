import {
  type AdvancedSearch,
  type Catalog,
  CATALOG_LISTS,
  CATALOG_SORTS,
  type CatalogFilters,
  type CatalogList,
  type CatalogSort,
  MAX_PAGE,
  MAX_QUERY_LENGTH,
  MAX_RUNTIME,
  MAX_YEAR,
  MIN_YEAR,
  TV_FORMATS,
  TV_STATUSES,
  VOTE_COUNTS,
} from "./media";

export type RawSearchParams = Record<string, string | string[] | undefined>;

export function readText(value: string | string[] | undefined) {
  return ((Array.isArray(value) ? value[0] : value) ?? "")
    .trim()
    .slice(0, MAX_QUERY_LENGTH);
}

function readNumber(
  value: string | string[] | undefined,
  min: number,
  max: number,
) {
  const text = readText(value);
  const number = Number(text);
  return /^\d+$/.test(text) && number >= min && number <= max
    ? String(number)
    : "";
}

function readGenres(value: string | string[] | undefined) {
  const genres = [value ?? []].flat();
  return [...new Set(genres.filter((id) => /^\d{1,9}$/.test(id)))];
}

/** Anyone can edit the URL, so values that make no sense are dropped. */
export function parseAdvancedSearch(params: RawSearchParams): AdvancedSearch {
  const type = params.type === "tv" ? "tv" : "movie";
  return {
    type,
    by: params.by === "title" ? "title" : "filters",
    title: readText(params.title),
    year: readNumber(params.year, MIN_YEAR, MAX_YEAR),
    // TMDB cannot filter TV shows by people.
    actor: type === "movie" ? readText(params.actor) : "",
    director: type === "movie" ? readText(params.director) : "",
    genres: readGenres(params.genre),
    from: readNumber(params.from, MIN_YEAR, MAX_YEAR),
    to: readNumber(params.to, MIN_YEAR, MAX_YEAR),
    rating: readNumber(params.rating, 1, 9),
    page: Number(readNumber(params.page, 1, MAX_PAGE)) || 1,
  };
}

export function isEmptySearch(search: AdvancedSearch) {
  if (search.by === "title") return !search.title;
  const { actor, director, genres, from, to, rating } = search;
  return !(actor || director || genres.length || from || to || rating);
}

export function advancedSearchUrl(search: AdvancedSearch, page: number) {
  const { type, by, title, year, actor, director, genres, from, to, rating } =
    search;
  const fields =
    by === "title"
      ? { title, year }
      : { actor, director, from, to, rating };
  const params = new URLSearchParams({ type, by });
  for (const [name, value] of Object.entries(fields)) {
    if (value) params.set(name, value);
  }
  if (by === "filters") {
    for (const genre of genres) params.append("genre", genre);
  }
  if (page > 1) params.set("page", String(page));
  return `/advanced-search?${params}`;
}

export const NO_FILTERS: CatalogFilters = {
  genres: [],
  from: "",
  to: "",
  rating: "",
  votes: "",
  language: "",
  minRuntime: "",
  maxRuntime: "",
  certification: "",
  status: "",
  format: "",
};

function readOption<T extends string>(
  value: string | string[] | undefined,
  options: Partial<Record<T, string>>,
): T | null {
  const text = readText(value);
  return Object.hasOwn(options, text) ? (text as T) : null;
}

function readPattern(value: string | string[] | undefined, pattern: RegExp) {
  const text = readText(value);
  return pattern.test(text) ? text : "";
}

export function defaultSort(list: CatalogList): CatalogSort {
  if (list === "newest") return "date.desc";
  return list === "top_rated" ? "rating.desc" : "popularity.desc";
}

export function parseCatalog(params: RawSearchParams): Catalog {
  const type = params.type === "tv" ? "tv" : "movie";
  const list = readOption(params.list, CATALOG_LISTS[type]) ?? "newest";
  const movie = type === "movie";
  return {
    type,
    list,
    sort: readOption(params.sort, CATALOG_SORTS[type]) ?? defaultSort(list),
    genres: readGenres(params.genre),
    from: readNumber(params.from, MIN_YEAR, MAX_YEAR),
    to: readNumber(params.to, MIN_YEAR, MAX_YEAR),
    rating: readNumber(params.rating, 1, 9),
    votes: VOTE_COUNTS.find((votes) => votes === params.votes) ?? "",
    language: readPattern(params.language, /^[a-z]{2}$/),
    minRuntime: readNumber(params.minRuntime, 1, MAX_RUNTIME),
    maxRuntime: readNumber(params.maxRuntime, 1, MAX_RUNTIME),
    certification: movie
      ? readPattern(params.certification, /^[A-Z0-9-]{1,10}$/)
      : "",
    status: movie ? "" : (readOption(params.status, TV_STATUSES) ?? ""),
    format: movie ? "" : (readOption(params.format, TV_FORMATS) ?? ""),
    page: Number(readNumber(params.page, 1, MAX_PAGE)) || 1,
  };
}

/** The same catalog for the other type, without what that type does not have. */
export function withType(catalog: Catalog, type: Catalog["type"]): Catalog {
  if (type === catalog.type) return { ...catalog, page: 1 };
  const list = CATALOG_LISTS[type][catalog.list] ? catalog.list : "newest";
  const keepSort = list === catalog.list && CATALOG_SORTS[type][catalog.sort];
  return {
    ...catalog,
    type,
    list,
    sort: keepSort ? catalog.sort : defaultSort(list),
    // Movies and TV shows have different genres.
    genres: [],
    certification: "",
    status: "",
    format: "",
    page: 1,
  };
}

/** Sorting by rating needs some votes, unless the list or the user sets them. */
export function needsMinVotes({ list, sort, votes }: Catalog) {
  return sort.startsWith("rating.") && list !== "top_rated" && !votes;
}

export function countFilters(catalog: Catalog) {
  const { genres, from, to, minRuntime, maxRuntime, ...rest } = catalog;
  const { rating, votes, language, certification, status, format } = rest;
  return [
    genres.length > 0,
    from || to,
    minRuntime || maxRuntime,
    rating,
    votes,
    language,
    certification,
    status,
    format,
  ].filter(Boolean).length;
}

/** Leaves out the default values to keep the URL short. */
export function catalogUrl(catalog: Catalog) {
  const { type, list, sort, genres, page, ...filters } = catalog;
  const params = new URLSearchParams();
  if (type !== "movie") params.set("type", type);
  if (list !== "newest") params.set("list", list);
  if (sort !== defaultSort(list)) params.set("sort", sort);
  for (const genre of genres) params.append("genre", genre);
  for (const name of Object.keys(NO_FILTERS) as (keyof typeof filters)[]) {
    if (filters[name]) params.set(name, filters[name]);
  }
  if (page > 1) params.set("page", String(page));
  return params.size > 0 ? `/catalog?${params}` : "/catalog";
}
