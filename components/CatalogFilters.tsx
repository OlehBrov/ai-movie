"use client";

import Form from "next/form";
import Link from "next/link";
import {
  type Catalog,
  type Genre,
  type Language,
  MAX_RUNTIME,
  TV_FORMATS,
  TV_STATUSES,
  VOTE_COUNTS,
} from "@/lib/media";
import { catalogUrl, countFilters, NO_FILTERS } from "@/lib/search-params";
import {
  GenreField,
  NumberField,
  RatingField,
  SelectField,
  YearField,
} from "./FormFields";

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

export function CatalogFilters({
  catalog,
  genres,
  languages,
  certifications,
  open,
}: {
  catalog: Catalog;
  genres: Genre[];
  languages: Language[];
  certifications: string[];
  open: boolean;
}) {
  const count = countFilters(catalog);
  const movie = catalog.type === "movie";

  return (
    <details
      open={open}
      className="rounded-xl border border-line bg-surface"
    >
      <summary className="cursor-pointer rounded-xl px-4 py-3 font-medium md:px-6">
        Filters{count > 0 && ` (${count})`}
      </summary>
      <Form action="/catalog" className="space-y-5 p-4 pt-2 md:p-6 md:pt-2">
        <input type="hidden" name="type" value={catalog.type} />
        <input type="hidden" name="list" value={catalog.list} />
        <input type="hidden" name="sort" value={catalog.sort} />

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          <YearField label="Year from" name="from" defaultValue={catalog.from} />
          <YearField label="Year to" name="to" defaultValue={catalog.to} />
          <RatingField defaultValue={catalog.rating} />
          <SelectField
            label="Votes"
            name="votes"
            defaultValue={catalog.votes}
            options={VOTE_COUNTS.map((votes) => ({
              value: votes,
              label: `${Number(votes).toLocaleString("en-US")} and more`,
            }))}
          />
          <NumberField
            label="Minutes from"
            name="minRuntime"
            min={1}
            max={MAX_RUNTIME}
            defaultValue={catalog.minRuntime}
            aria-describedby={movie ? "runtime-note" : undefined}
          />
          <NumberField
            label="Minutes to"
            name="maxRuntime"
            min={1}
            max={MAX_RUNTIME}
            defaultValue={catalog.maxRuntime}
            aria-describedby={movie ? "runtime-note" : undefined}
          />
          <SelectField
            label="Original language"
            name="language"
            defaultValue={catalog.language}
            options={languages.map(({ code, name }) => ({
              value: code,
              label: name,
            }))}
          />
          {movie ? (
            <SelectField
              label="Age rating (US)"
              name="certification"
              defaultValue={catalog.certification}
              options={certifications.map((value) => ({ value, label: value }))}
            />
          ) : (
            <>
              <SelectField
                label="Status"
                name="status"
                defaultValue={catalog.status}
                options={toOptions(TV_STATUSES)}
              />
              <SelectField
                label="Show type"
                name="format"
                defaultValue={catalog.format}
                options={toOptions(TV_FORMATS)}
              />
            </>
          )}
        </div>
        {movie && (
          <p id="runtime-note" className="text-sm text-muted">
            TMDB filters movies by length only roughly: some results may be
            shorter or longer.
          </p>
        )}
        <GenreField genres={genres} selected={catalog.genres} />

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="rounded-lg bg-accent px-8 py-3 font-semibold text-white transition-opacity hover:opacity-90"
          >
            Apply
          </button>
          <Link
            href={catalogUrl({ ...catalog, ...NO_FILTERS, page: 1 })}
            // Clears the fields that were changed but not applied.
            onClick={(event) =>
              event.currentTarget.closest("form")?.reset()
            }
            className="rounded-lg border border-line bg-card px-8 py-3 font-semibold transition-colors hover:border-accent"
          >
            Reset
          </Link>
        </div>
      </Form>
    </details>
  );
}
