<script lang="ts">
  import { compact, primary } from "#lib/ui.ts";
  import { TOTAL, type Step } from "./next-step.ts";

  let { step, onGo }: { step: Step; onGo: () => void } = $props();

  let hidden = $state(false);
  const button = `${primary} ${compact} shrink-0 whitespace-nowrap max-sm:px-4`;
</script>

{#if !hidden}
  <section
    aria-label="What to try next"
    class="fixed inset-x-3 bottom-3 z-20 mx-auto flex max-w-[640px] items-center gap-3 rounded-[18px] border border-white/15 bg-ink py-4 pr-3 pl-5 text-white shadow-[0_12px_32px_rgb(29_27_46/0.3)] sm:bottom-5"
  >
    <div aria-live="polite" class="min-w-0 flex-1">
      {#if step.number}
        <p class="text-[14px] leading-5 text-lilac">Step {step.number} of {TOTAL}</p>
      {/if}
      <p class="text-[16px] leading-[22px] font-medium">{step.text}</p>
    </div>
    {#if step.go}
      <button type="button" onclick={onGo} class={button}>{step.go.label}</button>
    {/if}
    {#if !step.number}
      <a href="/login" class={button}>Create an account</a>
    {/if}
    <button
      type="button"
      aria-label="Hide these steps"
      onclick={() => (hidden = true)}
      class="flex size-9 shrink-0 items-center justify-center rounded-full text-lilac hover:text-white focus-visible:outline-white"
    >
      <svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
      </svg>
    </button>
  </section>
{/if}
