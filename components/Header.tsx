import Link from "next/link";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { SearchButton } from "./SearchButton";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="relative z-20">
      <div className="page-container flex h-24 items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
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

        <div className="flex items-center gap-1 justify-self-end">
          <SearchButton />
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
