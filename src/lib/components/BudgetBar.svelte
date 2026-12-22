<script lang="ts">
  import { rupees } from "#lib/money.ts";
  import Bar from "./Bar.svelte";

  let { spent, held, free, size }: { spent: number; held: number; free: number; size: "lg" | "sm" } = $props();
</script>

<Bar
  {size}
  label="{rupees(spent)} spent, {rupees(held)} held as advances, {rupees(free)} free to spend"
  segments={[
    { value: spent, class: "bg-ink" },
    { value: held, class: "stripes" },
    { value: free, class: "bg-pink" },
  ]}
/>
