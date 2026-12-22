<script lang="ts">
  import type { Slip } from "./data.ts";
  import { dashes, printed } from "./slip.ts";

  /** Small enough to pick from a row of three. */
  let { slip, amount }: { slip: Slip; amount: number } = $props();
</script>

<span class="block font-receipt drop-shadow-[0_5px_10px_rgb(29_27_46/0.18)]">
  <span class="torn block bg-white px-2 pt-5 pb-7 text-center [--tooth:6px]">
    <span class="block text-[11px] leading-4 font-medium sm:text-[12px]">{slip.shop}</span>
    <span class="my-3 block {dashes}"></span>
    <span class="block text-[10.5px] leading-4 text-muted sm:text-[12px]">{slip.item}</span>
    <span class="mt-2 block text-[17px] leading-6 font-medium">{printed(amount)}</span>
  </span>
</span>
