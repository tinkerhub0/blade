<script lang="ts">
  import { page } from "$app/state";
  import type { NavLink } from "#lib/types.ts";
  import Avatar from "./Avatar.svelte";
  import Logo from "./Logo.svelte";
  import OrgSwitcher from "./OrgSwitcher.svelte";
  import SideNav from "./SideNav.svelte";

  type OrgLink = { slug: string; name: string };
  let {
    org,
    orgs,
    links,
    person,
  }: { org: OrgLink; orgs: OrgLink[]; links: NavLink[]; person: { name: string; role: string } } = $props();

  // The phone upload screen is full-bleed, so the navigation steps out of the way.
  const isUpload = $derived(page.url.pathname.endsWith("/upload"));
</script>

<aside
  class="px-5 pt-5 sm:px-8 lg:sticky lg:top-0 lg:h-dvh lg:w-[233.5px] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-line lg:px-4 lg:pt-[33px] lg:pb-6 {isUpload
    ? 'max-sm:hidden'
    : ''}"
>
  <div class="flex items-center justify-between">
    <a href="/dashboard" aria-label="Blade, back to dashboard" class="lg:ml-2"><Logo look="sidebar" /></a>
    <a href="/payment-details" aria-label="Your name and payment details" class="lg:hidden">
      <Avatar name={person.name} size={36} />
    </a>
  </div>

  <OrgSwitcher {org} {orgs} />

  <SideNav label={org.name} {links} />

  <a
    href="/payment-details"
    title="Your name and payment details"
    class="mt-6 hidden items-center gap-[10px] border-t border-line px-2 pt-4 lg:flex"
  >
    <Avatar name={person.name} size={36} />
    <span class="min-w-0">
      <span class="block truncate text-[15px] leading-5 font-semibold">{person.name}</span>
      <span class="block text-[13px] leading-[19px] text-muted">{person.role}</span>
    </span>
  </a>
</aside>
