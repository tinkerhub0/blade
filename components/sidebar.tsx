"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Avatar, OrgTile } from "./avatar";
import { Logo } from "./logo";

type OrgLink = { slug: string; name: string };

export function Sidebar({
  org,
  orgs,
  links,
  person,
}: {
  org: OrgLink;
  orgs: OrgLink[];
  links: { href: string; label: string; badge?: number }[];
  person: { name: string; role: string };
}) {
  const path = usePathname();
  const overview = links[0].href;
  const isUpload = path.endsWith("/upload");
  const nav = useRef<HTMLElement>(null);

  // On phones the links scroll sideways, so bring the current one into view.
  useEffect(() => {
    const active = nav.current?.querySelector<HTMLElement>("[aria-current]");
    if (active) nav.current!.scrollLeft = active.offsetLeft - nav.current!.offsetLeft - 60;
  }, [path]);

  return (
    <aside
      className={`px-5 pt-5 sm:px-8 lg:sticky lg:top-0 lg:h-dvh lg:w-[233.5px] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-line lg:px-4 lg:pt-[33px] lg:pb-6 ${
        // The phone upload screen is full-bleed, so the navigation steps out of the way.
        isUpload ? "max-sm:hidden" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <Link href="/dashboard" aria-label="Blade, back to dashboard" className="lg:ml-2">
          <Logo look="sidebar" />
        </Link>
        <Link href="/payment-details" aria-label="Your name and payment details" className="lg:hidden">
          <Avatar name={person.name} size={36} />
        </Link>
      </div>

      <OrgSwitcher org={org} orgs={orgs} path={path} />

      <nav
        ref={nav}
        aria-label={org.name}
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

      <Link
        href="/payment-details"
        title="Your name and payment details"
        className="mt-6 hidden items-center gap-[10px] border-t border-line px-2 pt-4 lg:flex"
      >
        <Avatar name={person.name} size={36} />
        <span className="min-w-0">
          <span className="block truncate text-[15px] leading-5 font-semibold">{person.name}</span>
          <span className="block text-[13px] leading-[19px] text-muted">{person.role}</span>
        </span>
      </Link>
    </aside>
  );
}

function OrgSwitcher({ org, orgs, path }: { org: OrgLink; orgs: OrgLink[]; path: string }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [path]);

  useEffect(() => {
    function close(event: Event) {
      if (!ref.current?.open) return;
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !ref.current.contains(event.target as Node)) {
        ref.current.open = false;
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  const item = "flex items-center gap-[10px] rounded-[10px] px-2 py-[7px] text-[15px] hover:bg-paper";
  return (
    <details ref={ref} className="relative mt-5 lg:mt-[29.5px]">
      <summary className="flex h-[60.5px] items-center gap-[10px] rounded-[14px] border border-line bg-white pr-3 pl-[10px] hover:border-field">
        <OrgTile name={org.name} className="size-9 rounded-[10px] bg-ink text-[15px]" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] leading-5 font-semibold">{org.name}</span>
          <span className="block text-[13px] leading-[19px] text-muted">Switch org</span>
        </span>
        <svg width="12" height="16" viewBox="0 0 12 16" fill="none" aria-hidden className="shrink-0 text-muted">
          <path
            d="M2 5.5l4-4 4 4M2 10.5l4 4 4-4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </summary>
      <div className="absolute inset-x-0 z-10 mt-2 max-h-[60vh] overflow-y-auto rounded-[14px] border border-line bg-white p-[6px] shadow-[0_12px_32px_rgb(29_27_46/0.14)]">
        {orgs.map((other) => (
          <Link key={other.slug} href={`/o/${other.slug}`} className={item}>
            <OrgTile name={other.name} className="size-7 rounded-[8px] bg-ink text-[12px]" />
            <span className={`truncate ${other.slug === org.slug ? "font-semibold" : ""}`}>{other.name}</span>
          </Link>
        ))}
        <div className="mt-[6px] border-t border-line pt-[6px]">
          <Link href="/dashboard" className={item}>
            Dashboard
          </Link>
          <Link href="/new" className={`${item} font-semibold text-crimson-dark`}>
            Create an org
          </Link>
        </div>
      </div>
    </details>
  );
}
