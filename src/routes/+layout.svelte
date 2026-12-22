<script lang="ts">
  import "@fontsource-variable/figtree";
  import "@fontsource-variable/bricolage-grotesque";
  // Receipts are printed in English, so DM Mono only needs latin. Its rupee sign comes from the fallback.
  import "@fontsource/dm-mono/latin-400.css";
  import "@fontsource/dm-mono/latin-500.css";
  import "../app.css";
  import figtree from "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url";
  import figtreeExt from "@fontsource-variable/figtree/files/figtree-latin-ext-wght-normal.woff2?url";
  import bricolage from "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2?url";
  import bricolageExt from "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-ext-wght-normal.woff2?url";
  import mono from "@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2?url";
  import monoMedium from "@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2?url";
  import { page } from "$app/state";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();

  /** Every screen shows rupees, and the rupee sign is in the latin-ext files, so both are needed at once. */
  const fonts = [figtree, figtreeExt, bricolage, bricolageExt, mono, monoMedium];

  const title = $derived(
    page.error ? (page.status === 404 ? "Not found · Blade" : "Blade") : (page.data.title ?? "Blade"),
  );
  const description = $derived(
    page.data.description ?? "Set a budget for your event, let people upload what they spent, and pay them back.",
  );
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  {#each fonts as href (href)}
    <link rel="preload" as="font" type="font/woff2" crossorigin="anonymous" {href} />
  {/each}
</svelte:head>

{@render children()}
