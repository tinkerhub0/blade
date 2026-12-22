<script lang="ts">
  import PayoutCard from "#lib/components/PayoutCard.svelte";
  import SentPayouts from "#lib/components/SentPayouts.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<h1 class="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Payouts</h1>
<p class="mt-[9px] max-w-[660px] text-[17px] leading-6 text-muted">
  Pay people from your own UPI or bank app, then mark it here so everyone can see it’s settled.
</p>

<div class="mt-8 space-y-4 lg:mt-[33px]">
  {#if data.people.length === 0}
    <div class="rounded-[20px] border-2 border-dashed border-outline px-6 py-14 text-center">
      <p class="text-[20px] font-semibold">Everyone’s paid back</p>
      <p class="mt-1 text-[16px] text-muted">People you owe show up here once you approve their receipts.</p>
    </div>
  {/if}
  {#each data.people as person (person.userId + person.total)}
    <PayoutCard base="/o/{data.org.slug}" orgId={data.org.id} orgName={data.org.name} {...person} />
  {/each}
</div>

{#if data.sent.length > 0}
  <SentPayouts sent={data.sent} />
{/if}
