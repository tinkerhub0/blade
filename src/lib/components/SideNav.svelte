<script lang="ts">
  import { page } from "$app/state";
  import type { NavLink } from "#lib/types.ts";

  /** An org's pages. The first link is its overview. */
  let { label, links }: { label: string; links: NavLink[] } = $props();

  let nav = $state<HTMLElement>();
  const path = $derived(page.url.pathname);
  const overview = $derived(links[0].href);

  // On phones the links scroll sideways, so bring the current one into view.
  $effect(() => {
    void path;
    const show = () => {
      const active = nav?.querySelector<HTMLElement>("[aria-current]");
      if (nav && active) nav.scrollLeft = active.offsetLeft - nav.offsetLeft - 60;
    };
    show();
    // The page can be ready before its fonts are, and the links widen when they arrive.
    if (document.fonts.status !== "loaded") void document.fonts.ready.then(show);
  });
</script>

<nav
  bind:this={nav}
  aria-label={label}
  class="-mx-5 mt-3 flex gap-1 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-6 lg:flex-col lg:overflow-visible lg:px-0"
>
  {#each links as link (link.href)}
    {const active = $derived(link.href === overview ? path === overview : path.startsWith(link.href))}
    <a
      href={link.href}
      aria-current={active ? "page" : undefined}
      class="flex h-11 shrink-0 items-center gap-2 rounded-[10px] px-3 text-[16px] whitespace-nowrap {active
        ? 'bg-mist font-semibold'
        : 'font-medium hover:bg-mist/50'}"
    >
      {link.label}
      {#if link.badge}
        <span
          class="flex h-[22px] min-w-6 items-center justify-center rounded-full bg-crimson px-[7px] text-[13px] font-bold text-white lg:ml-auto"
        >
          {link.badge}
        </span>
      {/if}
    </a>
  {/each}
</nav>
