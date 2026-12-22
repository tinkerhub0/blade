<script lang="ts">
  import ReceiptFields from "#lib/components/ReceiptFields.svelte";
  import { groupDigits, parseRupees } from "#lib/money.ts";
  import { firstName, today } from "#lib/text.ts";
  import { compact, outlineStrong } from "#lib/ui.ts";
  import { readMembers, samples, type Slip as SlipText, type State } from "./data.ts";
  import { useDemo } from "./demo.svelte.ts";
  import Slip from "./Slip.svelte";
  import SmallSlip from "./SmallSlip.svelte";

  const typed = (paise: number) => groupDigits(String(paise / 100));

  let { fixing }: { fixing?: State["receipts"][number] } = $props();

  const demo = useDemo();
  // svelte-ignore state_referenced_locally
  let picked = $state<{ slip: SlipText; amount: number } | undefined>(fixing);
  // svelte-ignore state_referenced_locally
  let amount = $state(fixing ? typed(fixing.amount) : "");
  // svelte-ignore state_referenced_locally
  let title = $state(fixing?.title ?? "");
  let date = $state(today());
  let error = $state<string>();
  let dateInput = $state<HTMLInputElement>();

  function pick(sample: (typeof samples)[number]) {
    picked = { slip: sample, amount: sample.amount };
    amount = typed(sample.amount);
    title = sample.title;
    error = undefined;
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    // Phones don't ask for the date, so don't record one nobody saw.
    const askedForDate = dateInput?.offsetParent != null;
    error = demo.send({
      title,
      amount: parseRupees(amount),
      date: askedForDate ? date : null,
      slip: picked?.slip ?? null,
      printed: picked?.amount ?? 0,
      fix: fixing?.id ?? null,
    });
  }
</script>

<h1 class="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">
  {fixing ? "Fix your receipt" : "Upload a receipt"}
</h1>
<form onsubmit={submit} novalidate class="mt-6 flex flex-col sm:mt-7 sm:gap-8 lg:grid lg:grid-cols-[463.5fr_464fr]">
  <div
    class="flex flex-col items-center justify-center rounded-[20px] border-2 border-dashed border-field bg-white px-4 py-8 sm:mt-[3.5px] sm:min-h-[552.5px] sm:px-6"
  >
    {#if picked}
      <Slip slip={picked.slip} amount={picked.amount} />
      {#if !fixing}
        <button type="button" onclick={() => (picked = undefined)} class="{outlineStrong} {compact} mt-6">
          Pick another
        </button>
      {/if}
    {:else}
      <h2 class="text-[20px] leading-7 font-semibold sm:text-[22px]">Pick a receipt to send</h2>
      <div class="mt-6 grid w-full grid-cols-3 gap-3 sm:gap-4">
        {#each samples as sample (sample.title)}
          <button type="button" onclick={() => pick(sample)} class="rounded-[6px] transition-transform hover:-translate-y-1">
            <SmallSlip slip={sample} amount={sample.amount} />
          </button>
        {/each}
      </div>
    {/if}
    <p class="mt-6 max-w-[340px] text-center text-[15px] leading-[21px] text-muted">
      In Blade you’d take a photo or add a PDF, and type the amount yourself.
    </p>
  </div>
  <ReceiptFields
    org={{ name: demo.org.name, isPublic: true }}
    reviewer={demo.org.is_owner ? null : firstName(demo.org.owner_name)}
    holding={readMembers(demo.state).find((member) => member.user_id === demo.me)!.holding}
    today={today()}
    note={fixing?.review_note ?? undefined}
    bind:amount
    bind:title
    bind:date
    bind:dateInput
    {error}
    pending={false}
  />
</form>
