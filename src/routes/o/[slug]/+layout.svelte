<script lang="ts">
  import Sidebar from "#lib/components/Sidebar.svelte";
  import type { LayoutProps } from "./$types";

  let { data, children }: LayoutProps = $props();
</script>

<div class="min-h-dvh lg:flex">
  <Sidebar {...data.sidebar} />
  <main class="min-w-0 flex-1 px-5 pb-16 sm:px-8 lg:px-10">
    <div class="mx-auto max-w-[960px]">{@render children()}</div>
  </main>
</div>
