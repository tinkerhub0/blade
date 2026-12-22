<script lang="ts">
  import type { Snippet } from "svelte";

  /** Copies text, or a path on this site as a full link. */
  let {
    text,
    path,
    children,
    done = "Copied",
    class: className,
  }: { text?: string; path?: string; children: Snippet; done?: string; class: string } = $props();

  let copied = $state<"idle" | "done" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(path ? window.location.origin + path : (text ?? ""));
      copied = "done";
    } catch {
      copied = "failed";
    }
    setTimeout(() => (copied = "idle"), 2000);
  }
</script>

<button type="button" onclick={copy} class={className}>
  <span aria-live="polite">
    {#if copied === "done"}{done}{:else if copied === "failed"}Couldn’t copy{:else}{@render children()}{/if}
  </span>
</button>
