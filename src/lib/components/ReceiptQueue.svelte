<script lang="ts">
  import { rupees } from "#lib/money.ts";
  import type { Receipt } from "#lib/types.ts";

  let { base, receipts, current }: { base: string; receipts: Receipt[]; current: string } = $props();
</script>

<ul class="mt-[27px] flex gap-[10px] overflow-x-auto pb-px">
  {#each receipts as receipt (receipt.id)}
    {const active = $derived(receipt.id === current)}
    <li class="shrink-0">
      <a
        href="{base}/receipts/{receipt.id}"
        aria-current={active ? "true" : undefined}
        class="block rounded-[14px] border px-[18px] py-[9px] {active
          ? 'border-ink bg-ink text-white'
          : 'border-outline bg-white hover:border-field'}"
      >
        <span class="flex max-w-[260px] text-[16px] leading-[21px] font-semibold">
          <span class="truncate">{receipt.title}</span>
          <span class="shrink-0">, {rupees(receipt.amount)}</span>
        </span>
        <span class="block text-[14px] leading-[19px]">{receipt.name} · Needs review</span>
      </a>
    </li>
  {/each}
</ul>
