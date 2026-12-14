import Form from "next/form";
import Link from "next/link";
import { MAX_QUERY_LENGTH } from "@/lib/media";
import { Icon } from "./Icons";

export function SearchForm({ className }: { className: string }) {
  return (
    <div className={className}>
      <Form
        action="/search"
        role="search"
        className="flex rounded-lg border border-line bg-card"
      >
        <input
          type="search"
          name="q"
          maxLength={MAX_QUERY_LENGTH}
          autoComplete="off"
          aria-label="Search by title or actor"
          placeholder="Title or actor"
          className="min-w-0 flex-1 rounded-lg px-4 py-2 placeholder:text-muted"
        />
        <button
          type="submit"
          aria-label="Search"
          className="rounded-lg px-3 text-muted transition-colors hover:text-foreground"
        >
          <Icon name="search" className="size-5" />
        </button>
      </Form>
      <Link
        href="/advanced-search"
        className="mt-1.5 inline-block rounded-lg border border-line bg-card px-3 py-1 text-sm text-muted transition-colors hover:text-foreground"
      >
        Advanced search
      </Link>
    </div>
  );
}
