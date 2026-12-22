<script lang="ts" module>
  import { rupees } from "#lib/money.ts";
  import type { LedgerEntry } from "#lib/types.ts";

  const statuses: Record<string, { label: string; pill?: string; dim?: boolean }> = {
    needs_review: { label: "Needs review", pill: "bg-amber text-amber-ink" },
    sent_back: { label: "Sent back", dim: true },
    to_pay: { label: "Approved, to pay back", pill: "bg-blush text-wine" },
    from_advance: { label: "Paid from advance" },
    paid_back: { label: "Paid back" },
    own: { label: "Spent by the owner" },
    held: { label: "With member" },
    used: { label: "Used up" },
    received: { label: "Received" },
    set: { label: "Budget set" },
  };

  function describe(entry: LedgerEntry): { title: string; detail: string } {
    switch (entry.kind) {
      case "budget_start":
        return { title: "Starting budget", detail: `Set by ${entry.person}` };
      case "budget_raise":
        return { title: "Budget raised", detail: `By ${entry.person}` };
      case "donation":
        return {
          title: entry.person ? `Donation from ${entry.person}` : "Anonymous donation",
          detail: entry.message ? `“${entry.message}”` : "No message",
        };
      case "advance":
        return { title: `Advance to ${entry.person}`, detail: `${rupees(entry.amount)} sent ahead of spending` };
      default:
        return { title: entry.title ?? "", detail: entry.person ?? "" };
    }
  }
</script>

<script lang="ts">
  import { dot, shortDate } from "#lib/text.ts";

  /** `base` is the org's address, like /o/monsoon-hack. On phones each entry folds into two lines; from `sm` up it's the full table. */
  let { entries, base }: { entries: LedgerEntry[]; base: string } = $props();

  const cell = "sm:border-t sm:border-[#e8e8ee] sm:px-4 sm:py-0";
</script>

<div role="region" aria-label="Transactions" class="overflow-hidden rounded-[16px] border border-line bg-white">
  <table class="block w-full text-left sm:table sm:table-fixed">
    <colgroup class="hidden sm:table-column-group">
      <col class="w-[10%]" />
      <col class="w-[34%]" />
      <col />
      <col class="w-[15%]" />
      <col class="w-[15%]" />
    </colgroup>
    <thead class="hidden sm:table-header-group">
      <tr class="h-[43px] text-[14px] text-muted [&>th]:px-4 [&>th]:font-medium">
        <th>Date</th>
        <th>What</th>
        <th>Status</th>
        <th class="text-right">Amount</th>
        <th class="text-right">Balance</th>
      </tr>
    </thead>
    <tbody class="block sm:table-row-group">
      {#each entries as entry (entry.id)}
        {const { title, detail } = $derived(describe(entry))}
        {const status = $derived(statuses[entry.status])}
        <tr
          class="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-t border-[#e8e8ee] px-4 py-3 first:border-t-0 sm:table-row sm:h-[68.75px] sm:border-0 sm:p-0"
        >
          <td class="order-3 text-[14px] text-muted tabular-nums sm:text-[16px] {cell}">
            {shortDate(entry.at)}<span class="sm:hidden">{dot}{status.label}</span>
          </td>
          <td class="order-1 min-w-0 {cell}">
            <span class="block text-[16px] leading-[22px] font-semibold break-words sm:truncate">{title}</span>
            <span class="block text-[14px] leading-5 text-muted sm:truncate">
              {detail}{#if entry.receipt_id}{dot}<a href="{base}/receipts/{entry.receipt_id}" class="link">Receipt</a
                >{/if}
            </span>
          </td>
          <td class="hidden sm:table-cell {cell}">
            {#if status.pill}
              <span class="inline-flex h-7 items-center rounded-full px-[11px] text-[14px] font-semibold {status.pill}">
                {status.label}
              </span>
            {:else}
              <span class={status.dim ? "text-muted" : ""}>{status.label}</span>
            {/if}
          </td>
          <td class="order-2 text-right tabular-nums {cell}">
            {#if entry.kind === "advance"}
              <span class="text-muted">{rupees(entry.amount)} held</span>
            {:else if entry.kind !== "receipt"}
              <span class="font-semibold text-green">+{rupees(entry.amount)}</span>
            {:else if entry.balance === null}
              <span class="text-muted {entry.status === 'sent_back' ? 'line-through' : ''}">{rupees(entry.amount)}</span>
            {:else}
              <span class="font-semibold">−{rupees(entry.amount)}</span>
            {/if}
          </td>
          <td
            class="order-4 text-right text-[14px] tabular-nums sm:text-[16px] {cell} {entry.balance === null
              ? 'text-muted'
              : 'max-sm:text-muted'}"
          >
            {entry.balance === null ? "Not yet" : rupees(entry.balance)}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
