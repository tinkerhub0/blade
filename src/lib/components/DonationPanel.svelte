<script lang="ts" module>
  import type { Pay } from "#lib/types.ts";

  export type PayProps = { pay: Pay; onAgain: () => void };
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { Form, type LocalAction } from "#lib/forms.svelte.ts";
  import { groupDigits, parseRupees, rupees } from "#lib/money.ts";
  import { count, firstName } from "#lib/text.ts";
  import type { DonationState } from "#lib/types.ts";
  import { dark, input, label, outlineStrong } from "#lib/ui.ts";
  import Bar from "./Bar.svelte";
  import CopyButton from "./CopyButton.svelte";
  import FormMessage from "./FormMessage.svelte";
  import MoneyInput, { boxedMoney } from "./MoneyInput.svelte";

  const presets = [100, 250, 500, 1000];

  let {
    slug,
    name,
    owner,
    takesUpi,
    set,
    setLabel,
    donated,
    donors,
    local,
    pay: payScreen,
  }: {
    slug: string;
    name: string;
    owner: string;
    takesUpi: boolean;
    set: number;
    setLabel: string;
    donated: number;
    donors: number;
    local?: LocalAction<DonationState>;
    /** What to show once the donation is recorded and there's money to send. */
    pay?: Snippet<[PayProps]>;
  } = $props();

  // svelte-ignore state_referenced_locally
  let amount = $state(takesUpi ? "500" : "");
  // svelte-ignore state_referenced_locally
  const form = new Form<DonationState>("donate", { local });
  /** The donation whose payment screen was put away with "Donate again". */
  let again = $state<number>();

  const paise = $derived(parseRupees(amount) ?? 0);
  const pay = $derived(form.state.pay && form.state.ok !== again ? form.state.pay : null);
  const legend = $derived.by(() => {
    const items: [string, string][] = [["bg-ink", setLabel]];
    if (donated > 0) items.push(["bg-white", `${rupees(donated)} from ${count(donors, "donor")}`]);
    if (paise > 0) items.push(["bg-gold", "You"]);
    return items;
  });
</script>

{#snippet payNow({ pay, onAgain }: PayProps)}
  <div class="text-center" role="status">
    <h2 class="display text-[26px] leading-8">Pay {firstName(pay.owner)} {rupees(pay.amount)}</h2>
    <p class="mt-2 text-[16px] leading-6 text-muted">
      <span class="max-lg:hidden">Scan this with any UPI app on your phone.</span>
      <span class="lg:hidden">Open your UPI app, or scan this from another phone.</span>
    </p>
    <a href={pay.link} class="{dark} mt-5 h-14 w-full rounded-[14px] text-[18px] font-bold lg:hidden">Open UPI app</a>
    <img src={pay.qr} alt="UPI QR code to pay {pay.upiId}" class="mx-auto mt-6 size-[220px]" />
    <div
      class="mt-6 flex items-center justify-between gap-3 rounded-[16px] border border-outline px-[18px] py-[13px] text-left"
    >
      <span class="min-w-0">
        <span class="block text-[14px] leading-5 text-muted">UPI ID</span>
        <span class="block text-[17px] leading-6 font-semibold break-all">{pay.upiId}</span>
      </span>
      <CopyButton text={pay.upiId} class="{outlineStrong} h-11 min-w-[73px] rounded-[10px] px-3 text-[16px]">
        Copy
      </CopyButton>
    </div>
    <p class="mt-4 text-[15px] leading-[22px] text-muted">
      Keep the note as <strong class="font-semibold text-ink">Blade {pay.reference}</strong> so
      {firstName(pay.owner)} can tell it’s yours. It joins the budget once they confirm it arrived.
    </p>
    <button type="button" onclick={onAgain} class="link mt-4 text-[16px] font-semibold">Donate again</button>
  </div>
{/snippet}

<div class="mt-10 grid gap-12 lg:mt-[69px] lg:grid-cols-[538px_538px] lg:justify-between">
  <div>
    <h1 class="figure -ml-[2px] text-[54px] leading-[0.925] tracking-[-0.038em] break-words sm:text-[88.5px]">
      Chip in for {name}
    </h1>
    <p class="mt-6 max-w-[450px] text-[18px] leading-[29px]">
      Your donation goes to {owner}, who runs the event, and is added to its budget.
    </p>
    <p class="mt-[37px] flex flex-wrap items-baseline gap-x-3">
      <span class="figure text-[48px]">{rupees(set + donated + paise)}</span>
      <span class="text-[18px]">{paise > 0 ? `budget with your ${rupees(paise)}` : "budget so far"}</span>
    </p>
    <div class="mt-[13px]">
      <Bar
        size="md"
        label={legend.map(([, text]) => text).join(", ")}
        segments={[
          { value: set, class: "bg-ink" },
          { value: donated, class: "bg-white" },
          { value: paise, class: "bg-gold" },
        ]}
      />
    </div>
    <ul class="mt-[14px] flex flex-wrap gap-x-6 gap-y-2 text-[17px]">
      {#each legend as [swatch, text] (swatch)}
        <li class="flex items-center gap-2">
          <span class="size-[14px] rounded-[4px] {swatch}"></span>
          {text}
        </li>
      {/each}
    </ul>
  </div>

  <div class="self-start rounded-[24px] bg-white p-5 text-ink sm:p-9">
    {#if !takesUpi}
      <div class="py-8 text-center">
        <p class="text-[21px] font-semibold">Donations aren’t open yet</p>
        <p class="mt-2 text-[16px] text-muted">
          {firstName(owner)} hasn’t added a UPI ID, so there’s nowhere to send the money.
        </p>
      </div>
    {:else if pay}
      {@render (payScreen ?? payNow)({ pay, onAgain: () => (again = form.state.ok) })}
    {:else}
      <form method="POST" action={form.local ? undefined : "?/donate"} {@attach form.enhance}>
        <input type="hidden" name="form" value={form.key} />
        <input type="hidden" name="slug" value={slug} />
        <div role="group" aria-label="Pick an amount" class="grid grid-cols-4 gap-2">
          {#each presets as preset (preset)}
            {const picked = $derived(paise === preset * 100)}
            <button
              type="button"
              aria-pressed={picked}
              onclick={() => (amount = groupDigits(String(preset)))}
              class="h-12 rounded-[12px] text-[16px] font-semibold sm:text-[17px] {picked
                ? 'border-2 border-crimson bg-blush text-wine'
                : 'border border-outline hover:border-field'}"
            >
              {rupees(preset * 100)}
            </button>
          {/each}
        </div>

        <label for="amount" class="{label} mt-5">Amount</label>
        <div class="mt-[6px]">
          <MoneyInput id="amount" name="amount" bind:value={amount} look="{boxedMoney} h-[80px] text-[48px]" />
        </div>
        <label for="name" class="{label} mt-5">Your name</label>
        <input
          id="name"
          name="name"
          maxlength={60}
          autocomplete="name"
          placeholder="Leave empty to stay anonymous"
          class="{input} mt-[6px] h-[50px] rounded-[12px] px-4 text-[17px]"
        />
        <label for="message" class="{label} mt-5">Message (optional)</label>
        <input
          id="message"
          name="message"
          maxlength={200}
          autocomplete="off"
          class="{input} mt-[6px] h-[50px] rounded-[12px] px-4 text-[17px]"
        />
        <FormMessage state={form.state} class="mt-3" />
        <button disabled={form.pending} class="{dark} mt-5 h-14 w-full rounded-[14px] text-[18px] font-bold">
          {paise > 0 ? `Donate ${rupees(paise)}` : "Donate"}
        </button>
        <p class="mt-[19px] text-[15px] leading-[22px] text-muted">
          Opens your UPI app. The budget goes up once {firstName(owner)} confirms the money arrived. Your name and
          message show in the public list.
        </p>
      </form>
    {/if}
  </div>
</div>
