<script lang="ts">
  import { page } from "$app/state";
  import OrgTile from "./OrgTile.svelte";

  type OrgLink = { slug: string; name: string };
  let { org, orgs }: { org: OrgLink; orgs: OrgLink[] } = $props();

  let menu = $state<HTMLDetailsElement>();

  // Close after moving to another page.
  $effect(() => {
    void page.url.pathname;
    if (menu) menu.open = false;
  });

  function close(event: Event) {
    if (!menu?.open) return;
    if (event instanceof KeyboardEvent ? event.key === "Escape" : !menu.contains(event.target as Node)) {
      menu.open = false;
    }
  }

  const item = "flex items-center gap-[10px] rounded-[10px] px-2 py-[7px] text-[15px] hover:bg-paper";
</script>

<svelte:document onpointerdown={close} onkeydown={close} />

<details bind:this={menu} class="relative mt-5 lg:mt-[29.5px]">
  <summary
    class="flex h-[60.5px] items-center gap-[10px] rounded-[14px] border border-line bg-white pr-3 pl-[10px] hover:border-field"
  >
    <OrgTile name={org.name} class="size-9 rounded-[10px] bg-ink text-[15px]" />
    <span class="min-w-0 flex-1">
      <span class="block truncate text-[15px] leading-5 font-semibold">{org.name}</span>
      <span class="block text-[13px] leading-[19px] text-muted">Switch org</span>
    </span>
    <svg width="12" height="16" viewBox="0 0 12 16" fill="none" aria-hidden="true" class="shrink-0 text-muted">
      <path
        d="M2 5.5l4-4 4 4M2 10.5l4 4 4-4"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </summary>
  <div
    class="absolute inset-x-0 z-10 mt-2 max-h-[60vh] overflow-y-auto rounded-[14px] border border-line bg-white p-[6px] shadow-[0_12px_32px_rgb(29_27_46/0.14)]"
  >
    {#each orgs as other (other.slug)}
      <a href="/o/{other.slug}" class={item}>
        <OrgTile name={other.name} class="size-7 rounded-[8px] bg-ink text-[12px]" />
        <span class="truncate {other.slug === org.slug ? 'font-semibold' : ''}">{other.name}</span>
      </a>
    {/each}
    <div class="mt-[6px] border-t border-line pt-[6px]">
      <a href="/dashboard" class={item}>Dashboard</a>
      <a href="/new" class="{item} font-semibold text-crimson-dark">Create an org</a>
    </div>
  </div>
</details>
