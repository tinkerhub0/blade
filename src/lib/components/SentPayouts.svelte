<script lang="ts">
  import { rupees } from "#lib/money.ts";
  import { shortDate } from "#lib/text.ts";
  import type { SentPayout } from "#lib/types.ts";

  let { sent }: { sent: SentPayout[] } = $props();

  const cell = "px-[18px] sm:border-t sm:border-[#e8e8ee]";
</script>

<section class="mt-8">
  <h2 class="display text-[25px] leading-8">Already sent</h2>
  <div class="mt-4 overflow-hidden rounded-[16px] border border-line bg-white">
    <table class="block w-full text-left text-[16px] sm:table sm:table-fixed">
      <colgroup class="hidden sm:table-column-group">
        <col class="w-[16%]" />
        <col class="w-[28%]" />
        <col />
        <col class="w-[18%]" />
      </colgroup>
      <thead class="hidden sm:table-header-group">
        <tr class="h-[43px] text-[14.5px] text-muted [&>th]:px-[18px] [&>th]:font-medium">
          <th>Date</th>
          <th>To</th>
          <th>For</th>
          <th class="text-right">Amount</th>
        </tr>
      </thead>
      <tbody class="block sm:table-row-group">
        {#each sent as row (row.id)}
          <tr
            class="grid grid-cols-[1fr_auto] border-t border-[#e8e8ee] py-3 first:border-t-0 sm:table-row sm:h-[51.4px] sm:border-0"
          >
            <td class="order-3 text-muted max-sm:text-[14px] {cell}">{shortDate(row.at)}</td>
            <td class="order-1 font-semibold sm:truncate {cell}">{row.to}</td>
            <td class="order-4 max-sm:text-right max-sm:text-[14px] max-sm:text-muted sm:truncate {cell}">{row.what}</td>
            <td class="order-2 text-right font-semibold tabular-nums {cell}">{rupees(row.amount)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>
