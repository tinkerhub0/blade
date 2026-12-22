<script lang="ts">
  import { pendingReceipts } from "#lib/demo/data.ts";
  import { useDemo } from "#lib/demo/demo.svelte.ts";
  import ReceiptScreen from "#lib/demo/ReceiptScreen.svelte";

  const demo = useDemo();
  const next = $derived(pendingReceipts(demo.state)[0]);
</script>

{#if next}
  <ReceiptScreen receipt={next} />
{:else}
  <h1 class="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Review receipts</h1>
  <div class="mt-6 rounded-[20px] border-2 border-dashed border-outline px-6 py-20 text-center">
    <p class="text-[20px] font-semibold">Nothing to review</p>
    <p class="mt-1 text-[16px] text-muted">Switch to Dev at the top to send another receipt.</p>
  </div>
{/if}
