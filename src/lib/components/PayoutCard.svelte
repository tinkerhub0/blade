<script lang="ts">
  import { Form, type LocalAction } from "#lib/forms.svelte.ts";
  import { rupees } from "#lib/money.ts";
  import { firstName, shortDate } from "#lib/text.ts";
  import type { PaymentDetails } from "#lib/types.ts";
  import { inputForm, outlineStrong, primary } from "#lib/ui.ts";
  import CopyButton from "./CopyButton.svelte";
  import FormMessage from "./FormMessage.svelte";

  let {
    base,
    orgId,
    name,
    total,
    receipts,
    details,
    local,
  }: {
    base: string;
    orgId: string;
    name: string;
    total: number;
    receipts: { id: string; title: string; owed: number; approved: string }[];
    details: PaymentDetails | null;
    local?: LocalAction;
  } = $props();

  // svelte-ignore state_referenced_locally
  const form = new Form(`pay ${receipts[0].id}`, { local });
  const upi = $derived(details?.method === "upi");
</script>

{#snippet detail(label: string, value: string)}
  <div class="flex items-center justify-between gap-3">
    <span class="min-w-0">
      <span class="block text-[14px] leading-5 text-muted">{label}</span>
      <span class="block text-[17.5px] leading-6 font-semibold break-all">{value}</span>
    </span>
    <CopyButton text={value} class="{outlineStrong} h-11 min-w-[73px] shrink-0 rounded-[10px] px-3 text-[16px]">
      Copy
    </CopyButton>
  </div>
{/snippet}

<div class="grid gap-8 rounded-[20px] border border-line bg-white p-5 sm:px-8 sm:pt-[31px] sm:pb-8 lg:grid-cols-2">
  <div class="flex flex-col">
    <h2 class="text-[17px] leading-6 text-muted">You owe {name}</h2>
    <p class="figure mt-px text-[56px] sm:text-[72px]">{rupees(total)}</p>
    <ul class="mt-8 border-t border-line lg:mt-auto">
      {#each receipts as receipt (receipt.id)}
        <li
          class="flex items-center justify-between gap-4 pt-4 not-last:border-b not-last:border-line not-last:pb-4"
        >
          <span class="min-w-0">
            <span class="block truncate text-[16.5px] leading-6 font-semibold">
              {receipt.title}{receipts.length > 1 ? `, ${rupees(receipt.owed)}` : ""}
            </span>
            <span class="block text-[15px] leading-[22px] text-muted">Approved {shortDate(receipt.approved)}</span>
          </span>
          <a href="{base}/receipts/{receipt.id}" class="link shrink-0 text-[16px] font-medium">See receipt</a>
        </li>
      {/each}
    </ul>
  </div>

  <form method="POST" action={form.local ? undefined : "?/pay"} {@attach form.enhance}>
    <input type="hidden" name="form" value={form.key} />
    <input type="hidden" name="org" value={orgId} />
    {#each receipts as receipt (receipt.id)}
      <input type="hidden" name="receipt" value={receipt.id} />
    {/each}

    <div class="rounded-[16px] border border-outline px-[18px] py-[14px]">
      {#if !details}
        <p class="py-1 text-[16px] leading-6">
          {firstName(name)} hasn’t added payment details yet. Ask them to add a UPI ID or bank account in Blade.
        </p>
      {:else if upi}
        {@render detail("UPI ID, from their profile", details.upi_id!)}
      {:else}
        <div class="space-y-3">
          {@render detail("Name on the account", details.account_name!)}
          {@render detail("Account number", details.account_number!)}
          {@render detail("IFSC", details.ifsc!)}
        </div>
      {/if}
    </div>

    <label for="reference-{receipts[0].id}" class="mt-[15.5px] block text-[16px] font-medium">
      {upi || !details ? "UPI reference (optional)" : "Transfer reference (optional)"}
    </label>
    <input
      id="reference-{receipts[0].id}"
      name="reference"
      maxlength={60}
      autocomplete="off"
      placeholder={upi || !details ? "12-digit number from your UPI app" : "From your bank app"}
      class="{inputForm} mt-[5px] h-12 px-[14px] text-[16px]"
    />
    <FormMessage state={form.state} class="mt-3" />
    <button disabled={form.pending} class="{primary} mt-4 h-[52px] w-full rounded-[12px] text-[17px] font-bold">
      Mark {rupees(total)} as paid
    </button>
  </form>
</div>
