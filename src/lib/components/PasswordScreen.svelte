<script lang="ts">
  import type { Snippet } from "svelte";
  import Logo from "./Logo.svelte";

  let { title, intro, children }: { title: string; intro: string; children: Snippet } = $props();
</script>

<main class="mx-auto min-h-dvh max-w-[508px] px-6 py-10 lg:py-[52px]">
  <Logo />
  <h1 class="display mt-20 text-[36px] leading-[1.05] sm:text-[44px]">{title}</h1>
  <p class="mt-4 text-[19px] leading-7 text-muted">{intro}</p>
  {@render children()}
</main>
