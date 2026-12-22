<script lang="ts">
  import { parseRupees, rupees } from "#lib/money.ts";
  import { inputForm, primary } from "#lib/ui.ts";
  import FormMessage from "./FormMessage.svelte";
  import MoneyInput from "./MoneyInput.svelte";

  /** The numbers that go with a receipt, and the button that sends it. */
  let {
    org,
    reviewer,
    holding,
    today,
    note,
    amount = $bindable(),
    title = $bindable(),
    date = $bindable(),
    dateInput = $bindable(),
    error,
    pending,
  }: {
    org: { name: string; isPublic: boolean };
    /** First name of the owner who'll review it, or null when that's you. */
    reviewer: string | null;
    holding: number;
    today: string;
    /** Why it was sent back, if it was. */
    note?: string;
    amount: string;
    title: string;
    date: string;
    /** Phones don't ask for the date. Whether this is on screen says if it was asked. */
    dateInput?: HTMLInputElement;
    error?: string;
    pending: boolean;
  } = $props();

  const paise = $derived(parseRupees(amount) ?? 0);
  const fromAdvance = $derived(Math.min(holding, paise));
</script>

<div class="flex flex-col max-sm:flex-1 max-sm:pt-5 sm:pt-[1.5px]">
  {#if note}
    <p class="mb-4 rounded-[14px] bg-amber px-4 py-3 text-[16px] leading-snug break-words text-amber-ink">
      Sent back: “{note}”
    </p>
  {/if}
  <label for="amount" class="block text-[16px] leading-[26px] font-medium">
    <span class="sm:hidden">Amount spent</span>
    <span class="max-sm:hidden">How much did you spend?</span>
  </label>
  <MoneyInput
    id="amount"
    name="amount"
    bind:value={amount}
    look="figure max-sm:h-[64px] max-sm:pb-1 max-sm:border-b-2 max-sm:border-ink max-sm:text-[56px] sm:mt-[5px] sm:h-[84px] sm:rounded-[16px] sm:border sm:border-field sm:bg-white sm:px-5 sm:text-[50px] sm:tracking-[-0.03em] sm:has-focus:ring-2 sm:has-focus:ring-ink/15"
  />

  <label for="title" class="mt-[14px] block text-[16px] leading-[26px] font-medium sm:mt-[18.5px]">
    What was it for?
  </label>
  <input
    id="title"
    bind:value={title}
    maxlength={120}
    autocomplete="off"
    placeholder="Lanyards for volunteers"
    class="{inputForm} mt-[3px] h-[50px] px-[14px] text-[17px] sm:mt-[5.5px] sm:px-4"
  />

  <div class="max-sm:hidden">
    <label for="date" class="mt-[18.5px] block text-[16px] leading-[26px] font-medium">Date on the receipt</label>
    <input
      bind:this={dateInput}
      id="date"
      type="date"
      max={today}
      bind:value={date}
      class="{inputForm} mt-[5px] h-[50px] px-4 text-[17px]"
    />
  </div>

  <dl
    class="mt-4 rounded-[16px] bg-mist px-4 sm:mt-[21px] sm:px-5 sm:py-1 [&>div]:flex [&>div]:min-h-[47.5px] [&>div]:items-center [&>div]:justify-between [&>div]:gap-4 [&>div]:text-[16px] sm:[&>div]:min-h-[48.5px] [&>div+div]:border-t [&>div+div]:border-outline"
  >
    {#if holding > 0}
      <div>
        <dt>From your {rupees(holding)} advance</dt>
        <dd class="font-semibold">{rupees(fromAdvance)}</dd>
      </div>
    {/if}
    <div>
      <dt>{reviewer ? "Paid back to you" : "Taken off the budget"}</dt>
      <dd class="font-semibold">{rupees(paise - fromAdvance)}</dd>
    </div>
  </dl>

  <div class="max-sm:mt-auto max-sm:pt-6 max-sm:pb-7">
    <FormMessage state={{ error }} class="mb-1 sm:mt-3 sm:-mb-1" />
    <button
      disabled={pending}
      class="{primary} mt-3 h-14 w-full rounded-[14px] text-[18px] font-bold sm:mt-[20px] sm:h-[54px]"
    >
      {#if pending}
        Sending…
      {:else if !reviewer}
        Add it to review
      {:else}
        <span class="sm:hidden">Send for approval</span>
        <span class="max-sm:hidden">Send to {reviewer} for approval</span>
      {/if}
    </button>
    <p class="mt-[9px] text-[14.5px] leading-5 text-muted max-sm:text-center sm:mt-5">
      {#if org.isPublic}
        <span class="sm:hidden">Entry is public. Receipt is members-only.</span>
        <span class="max-sm:hidden">Anyone can see the entry. Only members can open the receipt.</span>
      {:else}
        <span class="sm:hidden">Visible to everyone in {org.name}</span>
        <span class="max-sm:hidden">Everyone in {org.name} will be able to see this receipt.</span>
      {/if}
    </p>
  </div>
</div>
