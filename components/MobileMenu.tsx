"use client";

import { useState } from "react";
import { Icon } from "./Icons";
import { NavLinks } from "./NavLinks";

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="lg:hidden"
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        className="rounded-lg border-2 border-line bg-card p-2"
      >
        <Icon name={open ? "close" : "menu"} />
      </button>
      {open && (
        <nav
          aria-label="Mobile"
          className="absolute inset-x-4 top-18 z-10 flex flex-col gap-1 rounded-xl border border-line bg-surface p-3 shadow-xl"
        >
          <NavLinks
            onNavigate={() => setOpen(false)}
            linkClassName="rounded-lg px-4 py-3 text-muted"
            activeClassName="bg-card font-medium !text-foreground"
          />
        </nav>
      )}
    </div>
  );
}
