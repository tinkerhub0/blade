<script lang="ts">
  import { Form, type LocalAction } from "#lib/forms.svelte.ts";
  import { groupDigits, parseRupees, rupees } from "#lib/money.ts";
  import { card, inputForm, primary } from "#lib/ui.ts";
  import FormMessage from "./FormMessage.svelte";

  let {
    orgId,
    people,
    free,
    local,
  }: {
    orgId: string;
    people: { id: string; first: string; label: string }[];
    free: number;
    local?: LocalAction;
  } = $props();

  // svelte-ignore state_referenced_locally
  let personId = $state(people[0]?.id ?? "");
  let amount = $state("");
  // svelte-ignore state_referenced_locally
  const form = new Form("advance", { local, onOk: () => (amount = "") });

  const person = $derived(people.find((option) => option.id === personId) ?? people[0]);
  const paise = $derived(parseRupees(amount) ?? 0);
</script>

<section class="{card} px-5 pt-6 pb-[26px] sm:px-[26px]">
  <h2 class="display text-[25px] leading-9">Give an advance</h2>
  {#if !person}
    <p class="mt-3 text-[16px] leading-[23px] text-muted">
      Once someone joins, you can send them money before they spend it.
    </p>
  {:else}
    <form method="POST" action={form.local ? undefined : "?/advance"} {@attach form.enhance} class="mt-[17px]">
      <input type="hidden" name="form" value={form.key} />
      <input type="hidden" name="org" value={orgId} />
      <div class="grid grid-cols-[211fr_191fr] gap-3">
        <div class="min-w-0">
          <label for="person" class="block text-[16px] font-medium">To</label>
          <select
            id="person"
            name="person"
            value={person.id}
            onchange={(event) => (personId = event.currentTarget.value)}
            class="{inputForm} mt-[5px] h-12 px-3 text-[16px]"
          >
            {#each people as option (option.id)}
              <option value={option.id}>{option.label}</option>
            {/each}
          </select>
        </div>
        <div class="min-w-0">
          <label for="amount" class="block text-[16px] font-medium">Amount in ₹</label>
          <input
            id="amount"
            name="amount"
            inputmode="decimal"
            autocomplete="off"
            placeholder="1,000"
            value={amount}
            oninput={(event) => (amount = event.currentTarget.value = groupDigits(event.currentTarget.value))}
            class="{inputForm} mt-[5px] h-12 px-[14px] text-[16px] font-medium"
          />
        </div>
      </div>
      <p class="mt-[18px] text-[16px] leading-[22.5px]">
        {paise > free
          ? `Only ${rupees(free)} is free to spend.`
          : paise > 0
            ? `Free to spend goes from ${rupees(free)} to ${rupees(free - paise)}. `
            : `${rupees(free)} is free to spend. `}{paise <= free ? `${person.first}’s receipts use this first.` : ""}
      </p>
      <FormMessage state={form.state} class="mt-3" />
      <button
        disabled={form.pending || paise > free}
        class="{primary} mt-[18.5px] h-[50px] w-full rounded-[12px] text-[17px] font-bold"
      >
        I’ve sent it, record advance
      </button>
    </form>
  {/if}
</section>
