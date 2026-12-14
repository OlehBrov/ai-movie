import {
  type AdvancedSearch,
  MAX_PAGE,
  MAX_QUERY_LENGTH,
  MAX_YEAR,
  MIN_YEAR,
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

/** Anyone can edit the URL, so values that make no sense are dropped. */
export function parseAdvancedSearch(params: RawSearchParams): AdvancedSearch {
  const type = params.type === "tv" ? "tv" : "movie";
  const genres = [params.genre ?? []].flat();
  return {
    type,
    by: params.by === "title" ? "title" : "filters",
    title: readText(params.title),
    year: readNumber(params.year, MIN_YEAR, MAX_YEAR),
    // TMDB cannot filter TV shows by people.
    actor: type === "movie" ? readText(params.actor) : "",
    director: type === "movie" ? readText(params.director) : "",
    genres: [...new Set(genres.filter((id) => /^\d{1,9}$/.test(id)))],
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
