<script lang="ts">
  import PayoutCard from "#lib/components/PayoutCard.svelte";
  import SentPayouts from "#lib/components/SentPayouts.svelte";
  import { owed, paymentDetails, readSent } from "#lib/demo/data.ts";
  import { BASE, useDemo } from "#lib/demo/demo.svelte.ts";

  const demo = useDemo();
  const people = $derived(owed(demo.state));
</script>

<h1 class="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Payouts</h1>
<p class="mt-[9px] max-w-[660px] text-[17px] leading-6 text-muted">
  Pay people from your own UPI or bank app, then mark it here so everyone can see it’s settled.
</p>
<div class="mt-8 space-y-4 lg:mt-[33px]">
  {#if people.length === 0}
    <div class="rounded-[20px] border-2 border-dashed border-outline px-6 py-14 text-center">
      <p class="text-[20px] font-semibold">Everyone’s paid back</p>
      <p class="mt-1 text-[16px] text-muted">People you owe show up here once you approve their receipts.</p>
    </div>
  {/if}
  {#each people as person (person.userId + person.total)}
    <PayoutCard
      base={BASE}
      orgId=""
      orgName={demo.org.name}
      name={person.name}
      total={person.total}
      receipts={person.receipts.map((receipt) => ({
        id: receipt.id,
        title: receipt.title,
        owed: receipt.owed,
        approved: receipt.decided_at!,
      }))}
      details={paymentDetails[person.userId]}
      local={demo.pay}
    />
  {/each}
</div>
<SentPayouts sent={readSent(demo.state)} />
