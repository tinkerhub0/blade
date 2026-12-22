<script lang="ts">
  import type { Slip } from "./data.ts";
  import { dashes, printed } from "./slip.ts";

  /** A paper receipt, drawn. Stands in for the photo people would upload. */
  let { slip, amount }: { slip: Slip; amount: number } = $props();
  const total = $derived(printed(amount));
</script>

<div class="w-[290px] max-w-full rotate-[-1.5deg] font-receipt drop-shadow-[0_10px_20px_rgb(29_27_46/0.2)]">
  <div class="torn bg-white px-7 pt-9 pb-12">
    <p class="text-center text-[20px] leading-7 font-medium">{slip.shop}</p>
    <div class="my-5 {dashes}"></div>
    <p class="flex justify-between gap-3 text-[16px] leading-7">
      <span>{slip.item}</span>
      <span>{total}</span>
    </p>
    <div class="my-5 {dashes}"></div>
    <p class="flex items-baseline justify-between font-medium">
      <span class="text-[17px]">TOTAL</span>
      <span class="text-[26px] leading-none">{total}</span>
    </p>
  </div>
</div>
