import Link from "next/link";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { SearchForm } from "./SearchForm";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="relative z-20">
      <div className="page-container flex h-(--header-height) flex-wrap content-center items-center justify-between gap-x-4 gap-y-3 xl:grid xl:grid-cols-[1fr_auto_1fr]">
        <Link
          href="/"
          className="flex items-center gap-2 justify-self-start text-xl font-bold"
        >
          <svg viewBox="0 0 32 32" aria-hidden className="size-9">
            <rect width="32" height="32" rx="9" className="fill-accent" />
            <path d="M12 9.5v13l11-6.5z" fill="#fff" />
          </svg>
          AI Movie
        </Link>

        <nav
          aria-label="Main"
          className="hidden gap-1 rounded-xl border-4 border-line bg-surface p-2 lg:flex"
        >
          <NavLinks
            linkClassName="rounded-lg px-5 py-2.5 text-muted transition-colors hover:text-foreground"
            activeClassName="bg-card font-medium !text-foreground"
          />
        </nav>

        {/* On narrow screens the search takes its own row under the logo. */}
        <div className="contents xl:flex xl:items-start xl:justify-end xl:gap-3">
          <SearchForm className="order-last w-full xl:order-none xl:max-w-sm" />
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
