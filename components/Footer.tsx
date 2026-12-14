import { NavLinks } from "./NavLinks";

export function Footer() {
  return (
    <footer className="mt-20 bg-surface">
      <div className="page-container py-12">
        <nav
          aria-label="Footer"
          className="flex flex-col gap-4 sm:flex-row sm:gap-12"
        >
          <NavLinks linkClassName="font-semibold transition-colors hover:text-accent" />
        </nav>
        <p className="mt-10 border-t border-line pt-6 text-sm text-muted">
          This product uses the TMDB API but is not endorsed or certified by
          TMDB. Data and images:{" "}
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-foreground"
          >
            The Movie Database
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
