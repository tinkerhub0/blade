<script lang="ts" module>
  export const boxedMoney =
    "figure rounded-[16px] border border-field bg-white px-5 tracking-[-0.03em] has-focus:ring-2 has-focus:ring-ink/15";
</script>

<script lang="ts">
  import { groupDigits } from "#lib/money.ts";

  /** A rupee amount that adds commas as you type. */
  let {
    id,
    name,
    value = $bindable(),
    look,
    autofocus,
  }: { id: string; name?: string; value: string; look: string; autofocus?: boolean } = $props();

  let input = $state<HTMLInputElement>();

  function format() {
    if (!input) return;
    // Count what sits after the caret, so commas appearing don't move it.
    const tail = input.value.length - (input.selectionStart ?? input.value.length);
    value = input.value = groupDigits(input.value);
    const at = Math.max(0, value.length - tail);
    input.setSelectionRange(at, at);
  }
</script>

<!-- The ₹ and the padding around the field are part of it, so a click anywhere in the box types into it. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="flex items-center has-focus:border-ink {look}" onclick={() => input?.focus()}>
  <span aria-hidden="true" class="mr-[0.08em] sm:mr-[6.5px]">₹</span>
  <!-- svelte-ignore a11y_autofocus -->
  <input
    bind:this={input}
    {id}
    {name}
    {value}
    inputmode="decimal"
    autocomplete="off"
    {autofocus}
    placeholder="0"
    class="w-full min-w-0 bg-transparent outline-none placeholder:text-outline"
    oninput={format}
  />
</div>
