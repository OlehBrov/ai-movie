import { type Genre, MAX_YEAR, MIN_YEAR } from "@/lib/media";

export const fieldClass =
  "mt-2 w-full rounded-lg border border-line bg-card px-4 py-2.5 placeholder:text-muted disabled:cursor-not-allowed disabled:opacity-50";

export function NumberField({
  label,
  ...props
}: { label: string } & React.ComponentProps<"input">) {
  return (
    <label className="block">
      {label}
      <input
        type="number"
        placeholder="Any"
        className={fieldClass}
        {...props}
      />
    </label>
  );
}

export function YearField(props: React.ComponentProps<typeof NumberField>) {
  return <NumberField min={MIN_YEAR} max={MAX_YEAR} {...props} />;
}

export function SelectField({
  label,
  options,
  defaultValue,
  ...props
}: {
  label: string;
  options: { value: string; label: string }[];
  defaultValue: string;
} & Omit<React.ComponentProps<"select">, "defaultValue">) {
  // The options may have failed to load. Without its own option the applied
  // value would turn into "Any" and be lost on the next submit.
  const missing =
    defaultValue !== "" &&
    !options.some((option) => option.value === defaultValue);

  return (
    <label className="block">
      {label}
      <select className={fieldClass} defaultValue={defaultValue} {...props}>
        <option value="">Any</option>
        {missing && <option value={defaultValue}>{defaultValue}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function RatingField({ defaultValue }: { defaultValue: string }) {
  return (
    <SelectField
      label="Rating"
      name="rating"
      defaultValue={defaultValue}
      options={[9, 8, 7, 6, 5, 4, 3, 2, 1].map((rating) => ({
        value: String(rating),
        label: `${rating} and higher`,
      }))}
    />
  );
}

export function GenreField({
  genres,
  selected,
}: {
  genres: Genre[];
  selected: string[];
}) {
  // Without the names the applied genres must still be submitted.
  const choices =
    genres.length > 0
      ? genres
      : selected.map((id) => ({ id: Number(id), name: `Genre ${id}` }));

  return (
    <fieldset>
      <legend>Genres (a title must have all of the selected ones)</legend>
      {genres.length === 0 && (
        <p className="mt-2 text-sm text-muted">
          Could not load genres. The other filters still work.
        </p>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        {choices.map((genre) => (
          <label
            key={genre.id}
            className="cursor-pointer rounded-lg border border-line bg-card px-3 py-1.5 text-sm text-muted has-checked:border-accent has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
          >
            <input
              type="checkbox"
              name="genre"
              value={genre.id}
              defaultChecked={selected.includes(String(genre.id))}
              className="mr-2 accent-accent"
            />
            {genre.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
