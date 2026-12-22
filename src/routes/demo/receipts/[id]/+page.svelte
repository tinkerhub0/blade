<script lang="ts">
  import { page } from "$app/state";
  import { BASE, useDemo } from "#lib/demo/demo.svelte.ts";
  import ReceiptScreen from "#lib/demo/ReceiptScreen.svelte";
  import { compact, primary } from "#lib/ui.ts";

  const demo = useDemo();
  const receipt = $derived(demo.state.receipts.find((item) => item.id === page.params.id));
</script>

{#if receipt}
  <ReceiptScreen {receipt} />
{:else}
  <h1 class="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">This receipt is gone</h1>
  <p class="mt-2 text-[17px] leading-6 text-muted">The demo starts over when you refresh the page.</p>
  <a href={BASE} class="{primary} {compact} mt-6">Go to overview</a>
{/if}
