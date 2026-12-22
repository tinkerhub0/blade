<script lang="ts">
  import ReceiptDetails from "#lib/components/ReceiptDetails.svelte";
  import ReceiptQueue from "#lib/components/ReceiptQueue.svelte";
  import { pendingReceipts, readMembers, type State } from "./data.ts";
  import { BASE, useDemo } from "./demo.svelte.ts";
  import Slip from "./Slip.svelte";

  let { receipt }: { receipt: State["receipts"][number] } = $props();

  const demo = useDemo();
  const reviewing = $derived(demo.org.is_owner && receipt.status === "pending");
</script>

<h1 class="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">
  {reviewing ? "Review receipts" : "Receipt"}
</h1>
{#if reviewing}
  <ReceiptQueue base={BASE} receipts={pendingReceipts(demo.state)} current={receipt.id} />
{/if}
<ReceiptDetails
  org={demo.org}
  base={BASE}
  {receipt}
  userId={demo.me!}
  holding={readMembers(demo.state).find((member) => member.user_id === receipt.user_id)!.holding}
  review={demo.review}
>
  {#snippet file()}
    <div class="flex h-[420px] items-center justify-center overflow-hidden rounded-[20px] bg-desk px-6 lg:h-[610px]">
      <Slip slip={receipt.slip} amount={receipt.printed} />
    </div>
  {/snippet}
</ReceiptDetails>
