"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type NavLink = { href: string; label: string; badge?: number };

/** An org's pages. The first link is its overview. */
export function SideNav({ label, links }: { label: string; links: NavLink[] }) {
  const path = usePathname();
  const overview = links[0].href;
  const nav = useRef<HTMLElement>(null);

  // On phones the links scroll sideways, so bring the current one into view.
  useEffect(() => {
    const active = nav.current?.querySelector<HTMLElement>("[aria-current]");
    if (active) nav.current!.scrollLeft = active.offsetLeft - nav.current!.offsetLeft - 60;
  }, [path]);

  return (
    <nav
      ref={nav}
      aria-label={label}
      className="-mx-5 mt-3 flex gap-1 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-6 lg:flex-col lg:overflow-visible lg:px-0"
    >
      {links.map((link) => {
        const active = link.href === overview ? path === overview : path.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`flex h-11 shrink-0 items-center gap-2 rounded-[10px] px-3 text-[16px] whitespace-nowrap ${
              active ? "bg-mist font-semibold" : "font-medium hover:bg-mist/50"
            }`}
          >
            {link.label}
            {!!link.badge && (
              <span className="flex h-[22px] min-w-6 items-center justify-center rounded-full bg-crimson px-[7px] text-[13px] font-bold text-white lg:ml-auto">
                {link.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
