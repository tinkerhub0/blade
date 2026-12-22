<script lang="ts">
  import { Form, type LocalAction } from "#lib/forms.svelte.ts";
  import { plainRupees, rupees, upiLink } from "#lib/money.ts";
  import { count, dot, firstName, shortDate } from "#lib/text.ts";
  import type { PaymentDetails } from "#lib/types.ts";
  import { dark, outlineStrong, primary } from "#lib/ui.ts";
  import CopyButton from "./CopyButton.svelte";
  import FormMessage from "./FormMessage.svelte";

  let {
    base,
    orgId,
    orgName,
    name,
    total,
    receipts,
    details,
    local,
  }: {
    base: string;
    orgId: string;
    orgName: string;
    name: string;
    total: number;
    receipts: { id: string; title: string; owed: number; approved: string }[];
    details: PaymentDetails | null;
    local?: LocalAction;
  } = $props();

  // svelte-ignore state_referenced_locally
  const form = new Form(`pay ${receipts[0].id}`, { local });
  // svelte-ignore state_referenced_locally
  const id = `pay-${receipts[0].id}`;
  /** Without scripts, a refusal comes back with a new page, so the popup has to open with it to show why. */
  const refused = !!form.state.error;

  // Each way to pay works only if the person added it.
  const upi = $derived(details?.upi_id ?? null);
  const bank = $derived(
    details?.account_name && details.account_number && details.ifsc
      ? { name: details.account_name, number: details.account_number, ifsc: details.ifsc }
      : null,
  );
  const first = $derived(firstName(name));
  const what = $derived(receipts.length === 1 ? receipts[0].title : count(receipts.length, "receipt"));
  // The demo must never give anyone something they could really pay, so it gets no link.
  const link = $derived(upi && !form.local ? upiLink({ upiId: upi, name, amount: total, note: `Blade ${what}` }) : null);

  let dialog = $state<HTMLDialogElement>();
  let pretending = $state(false);

  // Browsers that know `command` open and close the popup without scripts. These cover the rest.
  const open = () => {
    if (dialog && !dialog.open) dialog.showModal();
  };
  const close = () => dialog?.close();

  /** "Extension boards" reads as "extension boards" mid-sentence, but "HDMI cables" stays as it is. */
  const midSentence = (text: string) => text.replace(/^\p{Lu}(?=\p{Ll})/u, (letter) => letter.toLowerCase());
  /** "5010023847716" as "50100 2384 7716": fours from the end, never one digit on its own. */
  const grouped = (digits: string) => digits.replace(/\B(?=(\d{4})+$)/g, " ").replace(/^(\d) /, "$1");
</script>

{#snippet onFile(label: string, value: string | null)}
  <li class="flex items-center gap-3 text-[17px] leading-7">
    <span aria-hidden="true" class="size-3 shrink-0 rounded-full {value ? 'bg-green' : 'border-2 border-outline'}"
    ></span>
    <span class="shrink-0 font-semibold">{label}</span>
    <span class="min-w-0 truncate text-muted">{value ?? "Not added"}</span>
  </li>
{/snippet}

{#snippet copyRow(label: string, shown: string, copied: string, upper = false)}
  <div class="flex items-center justify-between gap-3 py-[13px]">
    <span class="min-w-0">
      <span class="block text-[14px] leading-5 text-muted">{label}</span>
      <span class="block font-receipt text-[17px] leading-6 break-all {upper ? 'uppercase' : ''}">{shown}</span>
    </span>
    <CopyButton text={copied} class="{outlineStrong} h-11 min-w-[84px] shrink-0 rounded-[10px] px-3 text-[16px]">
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

  <div class="flex flex-col">
    <h3 class="text-[15px] leading-6 font-medium text-muted">On {first}’s profile</h3>
    <ul class="mt-3 space-y-[10px]">
      {@render onFile("UPI ID", upi)}
      {@render onFile("Bank account", bank && `${bank.ifsc.slice(0, 4)} ····${bank.number.slice(-4)}`)}
    </ul>
    {#if !upi && !bank}
      <p class="mt-3 text-[15px] leading-[22px] text-muted">Ask {first} to add one in Blade.</p>
    {/if}
    <div class="mt-auto pt-6">
      <button
        type="button"
        commandfor={id}
        command="show-modal"
        onclick={open}
        class="{primary} h-14 w-full rounded-[12px] text-[18px] font-bold"
      >
        Pay {rupees(total)}
      </button>
    </div>
  </div>

  <dialog
    bind:this={dialog}
    {id}
    open={refused}
    closedby="any"
    aria-labelledby="{id}-title"
    {@attach (element) => {
      // Opened by the server to show a refusal: open it again as a popup, over the page.
      if (element.open && !element.matches(":modal")) {
        element.close();
        element.showModal();
      }
    }}
    class="fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[488px] overflow-y-auto overscroll-contain rounded-[24px] bg-white p-0 text-ink shadow-[0_24px_64px_rgb(29_27_46/0.28)] backdrop:bg-ink/55"
  >
    <div class="p-6 sm:p-7">
      <div class="flex items-start justify-between gap-4">
        <h2 id="{id}-title" class="pt-1 text-[17px] leading-6 text-muted">Pay {name}</h2>
        <button
          type="button"
          commandfor={id}
          command="close"
          onclick={close}
          aria-label="Close"
          class="flex size-11 shrink-0 items-center justify-center rounded-full border border-outline hover:border-field"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
      </div>
      <p class="figure -mt-2 text-[56px]">{rupees(total)}</p>
      <p class="mt-2 truncate text-[16px] leading-6 text-muted">
        For {midSentence(what)}{dot}{orgName}
      </p>
      {#if !upi && !bank}
        <p class="mt-3 text-[16px] leading-6">{first} hasn’t added a UPI ID or bank account yet.</p>
      {/if}

      <div class="mt-6 flex gap-2">
        {#snippet upiLabel()}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" class="mr-[10px] shrink-0">
            <path
              d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          Pay via UPI
        {/snippet}
        {#if link}
          <a href={link} class="{primary} h-14 min-w-0 flex-1 rounded-[12px] text-[18px] font-bold">
            {@render upiLabel()}
          </a>
        {:else}
          <button
            type="button"
            disabled={!upi}
            onclick={() => (pretending = true)}
            class="{primary} h-14 min-w-0 flex-1 rounded-[12px] text-[18px] font-bold"
          >
            {@render upiLabel()}
          </button>
        {/if}
        {#if upi}
          <CopyButton text={upi} class="{outlineStrong} h-14 shrink-0 rounded-[12px] px-4 text-[16px]">
            Copy UPI ID
          </CopyButton>
        {:else}
          <button type="button" disabled class="{outlineStrong} h-14 shrink-0 rounded-[12px] px-4 text-[16px]">
            Copy UPI ID
          </button>
        {/if}
      </div>
      {#if pretending}
        <p
          role="status"
          class="mt-3 rounded-[16px] border-2 border-dashed border-field px-4 py-3 text-[15px] leading-[22px] text-muted"
        >
          This opens your UPI app with {rupees(total)} filled in. This is a demo, so there’s nothing to pay.
        </p>
      {/if}

      {#if bank}
        <details class="group mt-[10px]">
          <summary class="{outlineStrong} h-14 w-full rounded-[12px] text-[18px] font-bold">
            <span class="group-open:hidden">Show bank details</span>
            <span class="hidden group-open:inline">Hide bank details</span>
          </summary>
          <div class="mt-6 divide-y divide-line rounded-[16px] border border-line px-[18px] py-[3px]">
            {@render copyRow("Account holder", bank.name, bank.name, true)}
            {@render copyRow("Account number", grouped(bank.number), bank.number)}
            {@render copyRow("IFSC", bank.ifsc, bank.ifsc)}
            {@render copyRow("Amount", plainRupees(total), plainRupees(total))}
          </div>
        </details>
      {:else}
        <button
          type="button"
          disabled
          class="{outlineStrong} mt-[10px] h-14 w-full rounded-[12px] text-[18px] font-bold"
        >
          Show bank details
        </button>
      {/if}

      <form
        method="POST"
        action={form.local ? undefined : "?/pay"}
        {@attach form.enhance}
        class="mt-[22px] border-t border-line pt-5"
      >
        <input type="hidden" name="form" value={form.key} />
        <input type="hidden" name="org" value={orgId} />
        {#each receipts as receipt (receipt.id)}
          <input type="hidden" name="receipt" value={receipt.id} />
        {/each}
        <p class="text-[15.5px] leading-[22px] text-muted">Paid outside Blade? Mark it here so everyone sees it.</p>
        <FormMessage state={form.state} class="mt-3" />
        <button disabled={form.pending} class="{dark} mt-3 h-[52px] w-full rounded-[12px] text-[17px] font-bold">
          I’ve sent it, mark as paid
        </button>
      </form>
    </div>
  </dialog>
</div>
