"use client";

import Form from "next/form";
import { useState } from "react";
import {
  type AdvancedSearch,
  type Genre,
  MAX_QUERY_LENGTH,
  MAX_YEAR,
  type MediaType,
  MIN_YEAR,
} from "@/lib/media";

const fieldClass =
  "mt-2 w-full rounded-lg border border-line bg-card px-4 py-2.5 placeholder:text-muted disabled:cursor-not-allowed disabled:opacity-50";

function Switch<T extends string>({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex gap-1 rounded-xl border border-line bg-background p-1.5">
      <legend className="sr-only">{label}</legend>
      {(Object.keys(options) as T[]).map((option) => (
        <label
          key={option}
          className="cursor-pointer rounded-lg px-4 py-2 text-muted has-checked:bg-accent has-checked:font-medium has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
        >
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            onChange={() => onChange(option)}
            className="sr-only"
          />
          {options[option]}
        </label>
      ))}
    </fieldset>
  );
}

function TextField({
  label,
  ...props
}: { label: string } & React.ComponentProps<"input">) {
  return (
    <label className="block">
      {label}
      <input
        type="text"
        maxLength={MAX_QUERY_LENGTH}
        autoComplete="off"
        className={fieldClass}
        {...props}
      />
    </label>
  );
}

function YearField({
  label,
  ...props
}: { label: string } & React.ComponentProps<"input">) {
  return (
    <label className="block">
      {label}
      <input
        type="number"
        min={MIN_YEAR}
        max={MAX_YEAR}
        placeholder="Any"
        className={fieldClass}
        {...props}
      />
    </label>
  );
}

export function AdvancedSearchForm({
  search,
  genres,
}: {
  search: AdvancedSearch;
  genres: Record<MediaType, Genre[]>;
}) {
  const [type, setType] = useState(search.type);
  const [by, setBy] = useState(search.by);
  const tv = type === "tv";

  return (
    <Form
      action="/advanced-search"
      className="space-y-6 rounded-xl border border-line bg-surface p-4 md:p-6"
    >
      <div className="flex flex-wrap gap-3">
        <Switch
          label="What to search for"
          name="type"
          value={type}
          options={{ movie: "Movies", tv: "TV shows" }}
          onChange={setType}
        />
        <Switch
          label="How to search"
          name="by"
          value={by}
          options={{ title: "By title", filters: "By filters" }}
          onChange={setBy}
        />
      </div>

      {/* A disabled fieldset keeps its values but does not submit them. */}
      <fieldset
        disabled={by !== "title"}
        hidden={by !== "title"}
        className="grid gap-5 md:grid-cols-[3fr_1fr]"
      >
        <TextField label="Title" name="title" defaultValue={search.title} />
        <YearField
          label={tv ? "First air year" : "Release year"}
          name="year"
          defaultValue={search.year}
        />
      </fieldset>

      <fieldset
        disabled={by !== "filters"}
        hidden={by !== "filters"}
        className="space-y-5"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            label="Actor"
            name="actor"
            defaultValue={search.actor}
            disabled={tv}
            aria-describedby={tv ? "people-note" : undefined}
          />
          <TextField
            label="Director"
            name="director"
            defaultValue={search.director}
            disabled={tv}
            aria-describedby={tv ? "people-note" : undefined}
          />
        </div>
        {tv && (
          <p id="people-note" className="text-sm text-muted">
            TMDB can filter only movies by actor and director.
          </p>
        )}
        <div className="grid gap-5 md:grid-cols-3">
          <YearField label="Year from" name="from" defaultValue={search.from} />
          <YearField label="Year to" name="to" defaultValue={search.to} />
          <label className="block">
            Rating
            <select
              name="rating"
              defaultValue={search.rating}
              className={fieldClass}
            >
              <option value="">Any</option>
              {[9, 8, 7, 6, 5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} and higher
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset>
          <legend>Genres (a title must have all of the selected ones)</legend>
          {genres[type].length === 0 && (
            <p className="mt-2 text-sm text-muted">
              Could not load genres. The other filters still work.
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {genres[type].map((genre) => (
              <label
                key={genre.id}
                className="cursor-pointer rounded-lg border border-line bg-card px-3 py-1.5 text-sm text-muted has-checked:border-accent has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input
                  type="checkbox"
                  name="genre"
                  value={genre.id}
                  defaultChecked={search.genres.includes(String(genre.id))}
                  className="mr-2 accent-accent"
                />
                {genre.name}
              </label>
            ))}
          </div>
        </fieldset>
      </fieldset>

      <button
        type="submit"
        className="rounded-lg bg-accent px-8 py-3 font-semibold text-white transition-opacity hover:opacity-90"
      >
        Search
      </button>
    </Form>
  );
}
