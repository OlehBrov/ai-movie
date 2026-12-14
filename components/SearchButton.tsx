"use client";

import Form from "next/form";
import { useState } from "react";
import { MAX_QUERY_LENGTH } from "@/lib/media";
import { Icon } from "./Icons";

export function SearchButton() {
  const [open, setOpen] = useState(false);

  return (
    <div onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Close search" : "Open search"}
        className="rounded-lg p-2 transition-colors hover:bg-card"
      >
        <Icon name={open ? "close" : "search"} />
      </button>
      {open && (
        <Form
          action="/search"
          role="search"
          onSubmit={() => setOpen(false)}
          className="absolute inset-x-4 top-22 z-10 flex gap-2 rounded-xl border border-line bg-surface p-3 shadow-xl md:left-auto md:right-10 md:w-md"
        >
          <input
            type="search"
            name="q"
            maxLength={MAX_QUERY_LENGTH}
            autoFocus
            autoComplete="off"
            aria-label="Search movies and TV shows"
            placeholder="Search movies and TV shows"
            className="min-w-0 flex-1 rounded-lg border border-line bg-card px-4 py-2.5 placeholder:text-muted"
          />
          <button
            type="submit"
            className="rounded-lg bg-accent px-5 font-semibold text-white"
          >
            Search
          </button>
        </Form>
      )}
    </div>
  );
}
