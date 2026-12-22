<script lang="ts">
  import ReceiptDetails from "#lib/components/ReceiptDetails.svelte";
  import ReceiptFile from "#lib/components/ReceiptFile.svelte";
  import ReceiptQueue from "#lib/components/ReceiptQueue.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const base = $derived(`/o/${data.org.slug}`);
</script>

<h1 class="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">
  {data.pending ? "Review receipts" : "Receipt"}
</h1>
{#if data.pending}
  <ReceiptQueue {base} receipts={data.pending} current={data.receipt.id} />
{/if}
<ReceiptDetails org={data.org} {base} receipt={data.receipt} userId={data.userId} holding={data.holding}>
  {#snippet file()}<ReceiptFile url={data.url} path={data.receipt.file_path} title={data.receipt.title} />{/snippet}
</ReceiptDetails>
