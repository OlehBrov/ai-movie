"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const links = [
  { href: "/", label: "Home", match: /^\/$/ },
  {
    href: "/catalog",
    label: "Movies & TV Shows",
    match: /^\/(catalog|movie|tv)(\/|$)/,
  },
  { href: "/support", label: "Support", match: /^\/support(\/|$)/ },
];

type Props = {
  linkClassName: string;
  activeClassName?: string;
  onNavigate?: () => void;
};

function Links({
  linkClassName,
  activeClassName = "",
  onNavigate,
  pathname,
}: Props & { pathname: string | null }) {
  return links.map(({ href, label, match }) => {
    const active = pathname !== null && match.test(pathname);
    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        aria-current={pathname === href ? "page" : undefined}
        className={`${linkClassName} ${active ? activeClassName : ""}`}
      >
        {label}
      </Link>
    );
  });
}

function LinksWithPathname(props: Props) {
  return <Links {...props} pathname={usePathname()} />;
}

/** The pathname is unknown while /movie/[id] is prerendered, hence Suspense. */
export function NavLinks(props: Props) {
  return (
    <Suspense fallback={<Links {...props} pathname={null} />}>
      <LinksWithPathname {...props} />
    </Suspense>
  );
}
