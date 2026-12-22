<script lang="ts">
  import { initials } from "#lib/text.ts";

  let { name, class: className = "" }: { name: string; class?: string } = $props();
</script>

<span aria-hidden="true" class="flex shrink-0 items-center justify-center font-semibold text-white {className}">
  {initials(name)}
</span>
