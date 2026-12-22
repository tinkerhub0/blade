<script lang="ts">
  import Overview from "#lib/components/Overview.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Overview
  org={data.org}
  base="/o/{data.org.slug}"
  donationPage="/d/{data.org.slug}"
  entries={data.entries}
  cards={data.cards}
  donations={data.donations}
/>
