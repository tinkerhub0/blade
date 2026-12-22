<script lang="ts">
  import { curly } from "#lib/forms.svelte.ts";
  import type { FormState } from "#lib/types.ts";

  let { state, class: className = "" }: { state: FormState; class?: string } = $props();
</script>

<div aria-live="polite" class={state.error || state.notice ? className : ""}>
  {#if state.error}<p class="text-[15px] leading-snug font-medium text-crimson-dark">{curly(state.error)}</p>{/if}
  {#if state.notice}<p class="text-[15px] leading-snug font-medium text-green">{curly(state.notice)}</p>{/if}
</div>
