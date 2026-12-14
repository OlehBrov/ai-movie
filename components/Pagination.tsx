import Link from "next/link";

const linkClass =
  "rounded-lg border border-line bg-card px-5 py-2.5 font-medium";

function PageLink({ href, children }: { href: string | null; children: string }) {
  if (!href) {
    return (
      <span aria-disabled className={`${linkClass} opacity-40`}>
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      className={`${linkClass} transition-colors hover:border-accent`}
    >
      {children}
    </Link>
  );
}

export function Pagination({
  page,
  totalPages,
  getHref,
}: {
  page: number;
  totalPages: number;
  getHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label="Result pages"
      className="mt-8 flex flex-wrap items-center justify-center gap-4"
    >
      <PageLink href={page > 1 ? getHref(page - 1) : null}>Previous</PageLink>
      <span className="text-muted">
        Page {page} of {totalPages}
      </span>
      <PageLink href={page < totalPages ? getHref(page + 1) : null}>
        Next
      </PageLink>
    </nav>
  );
}
