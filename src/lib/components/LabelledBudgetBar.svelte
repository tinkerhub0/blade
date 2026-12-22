<script lang="ts">
  import { rupees } from "#lib/money.ts";
  import BudgetBar from "./BudgetBar.svelte";

  /** The big bar with an amount under each part, lined up with it when there's room. */
  let { spent, held, free }: { spent: number; held: number; free: number } = $props();

  const parts = $derived([
    { value: spent, label: "Spent and approved" },
    { value: held, label: "Held as advances" },
    { value: free, label: "Free to spend" },
  ]);
</script>

<div>
  <BudgetBar size="lg" {spent} {held} {free} />
  <dl class="mt-3 flex gap-1">
    {#each parts as part (part.label)}
      <div class="min-w-max basis-0 max-[374px]:min-w-min" style:flex-grow={part.value}>
        <!-- Padding goes in here because on the flex item it would throw off the widths. -->
        <div class="flex flex-col-reverse pr-3 pl-1">
          <dt class="mt-[3px] text-[13px] leading-5 text-muted sm:text-[15px]">{part.label}</dt>
          <dd class="text-[20px] leading-6 font-semibold">{rupees(part.value)}</dd>
        </div>
      </div>
    {/each}
  </dl>
</div>
