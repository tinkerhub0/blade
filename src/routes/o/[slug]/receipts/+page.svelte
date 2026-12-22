<script lang="ts">
  import ReceiptDetails from "#lib/components/ReceiptDetails.svelte";
  import ReceiptFile from "#lib/components/ReceiptFile.svelte";
  import ReceiptQueue from "#lib/components/ReceiptQueue.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const base = $derived(`/o/${data.org.slug}`);
</script>

<h1 class="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Review receipts</h1>
{#if !data.review}
  <div class="mt-6 rounded-[20px] border-2 border-dashed border-outline px-6 py-20 text-center">
    <p class="text-[20px] font-semibold">Nothing to review</p>
    <p class="mt-1 text-[16px] text-muted">New receipts show up here as people send them.</p>
  </div>
{:else}
  {const { receipt, url, holding } = $derived(data.review)}
  <ReceiptQueue {base} receipts={data.pending} current={receipt.id} />
  <ReceiptDetails org={data.org} {base} {receipt} userId={data.userId} {holding}>
    {#snippet file()}<ReceiptFile {url} path={receipt.file_path} title={receipt.title} />{/snippet}
  </ReceiptDetails>
{/if}
