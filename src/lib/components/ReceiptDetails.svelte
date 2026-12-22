<script lang="ts">
  import type { Snippet } from "svelte";
  import type { LocalAction } from "#lib/forms.svelte.ts";
  import { rupees } from "#lib/money.ts";
  import { dot, firstName, shortDate } from "#lib/text.ts";
  import type { Org, Receipt } from "#lib/types.ts";
  import { primary } from "#lib/ui.ts";
  import ReviewForm from "./ReviewForm.svelte";

  /** The file on the left, the numbers on the right. Owners can decide; everyone else can read. */
  let {
    org,
    base,
    receipt,
    userId,
    holding,
    file,
    review,
  }: {
    org: Org;
    base: string;
    receipt: Receipt;
    userId: string;
    /** The advance whoever sent it still has. */
    holding: number;
    file: Snippet;
    review?: LocalAction;
  } = $props();

  const mine = $derived(receipt.user_id === userId);
  const ownersOwn = $derived(receipt.user_id === org.owner_id);
  const first = $derived(firstName(receipt.name));
  const pending = $derived(receipt.status === "pending");

  const rows = $derived.by(() => {
    const fromAdvance = pending ? Math.min(holding, receipt.amount) : receipt.from_advance;
    const owed = receipt.amount - fromAdvance;
    const rows: [string, string][] = [];
    if (pending) rows.push(["Budget balance", `${rupees(org.balance)} → ${rupees(org.balance - receipt.amount)}`]);
    if (receipt.status !== "sent_back") {
      if (!ownersOwn) {
        rows.push(["Taken from advance", fromAdvance > 0 ? rupees(fromAdvance) : pending ? "No advance held" : "None"]);
      }
      rows.push(
        ownersOwn
          ? ["Owed", "Nothing, the owner spent it"]
          : [
              receipt.paid_at
                ? `Paid back ${shortDate(receipt.paid_at)}`
                : org.is_owner
                  ? `You ${pending ? "will owe" : "owe"} ${first}`
                  : pending
                    ? "To pay back"
                    : "Still to pay back",
              rupees(owed),
            ],
      );
      if (receipt.payment_reference) rows.push(["Payment reference", receipt.payment_reference]);
    }
    if (!pending) rows.push([receipt.status === "approved" ? "Approved" : "Sent back", shortDate(receipt.decided_at!)]);
    return rows;
  });
</script>

<div class="mt-6 grid gap-7 lg:grid-cols-2">
  {@render file()}
  <div>
    <p class="text-[16px] leading-[22px] text-muted">{mine ? "You claimed" : `${receipt.name} claims`}</p>
    <h2 class="figure mt-px text-[56px] break-words sm:text-[64px]">{rupees(receipt.amount)}</h2>
    <p class="mt-[8px] text-[17px] leading-6 break-words">
      “{receipt.title}”{#if receipt.receipt_date}<span class="text-muted">{dot}{shortDate(receipt.receipt_date)}</span
        >{/if}
    </p>
    <dl class="mt-[21.5px] rounded-[16px] border border-line bg-white px-5 py-[3.5px]">
      {#each rows as [label, value] (label)}
        <div
          class="flex min-h-[51px] items-center justify-between gap-4 border-t border-mist py-2 text-[16px] first:border-t-0"
        >
          <dt class="text-muted">{label}</dt>
          <dd class="text-right font-semibold break-words">{value}</dd>
        </div>
      {/each}
    </dl>

    {#if receipt.status === "sent_back"}
      <div class="mt-5 rounded-[16px] bg-amber px-5 py-4 text-amber-ink">
        <p class="text-[15px] font-semibold">Note from {firstName(org.owner_name)}</p>
        <p class="mt-1 text-[16px] break-words">{receipt.review_note}</p>
      </div>
      {#if mine}
        <a href="{base}/upload?fix={receipt.id}" class="{primary} mt-4 h-[52px] w-full rounded-[12px] text-[17px]">
          Fix and send again
        </a>
      {/if}
    {/if}
    {#if pending && org.is_owner}
      {#key receipt.id}
        <ReviewForm receiptId={receipt.id} person={mine ? null : first} amount={receipt.amount} local={review} />
      {/key}
    {/if}
    {#if pending && !org.is_owner}
      <p class="mt-5 text-[16px] text-muted">Waiting for {firstName(org.owner_name)} to review it.</p>
    {/if}
  </div>
</div>
