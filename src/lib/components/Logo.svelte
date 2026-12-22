<script lang="ts">
  const looks = {
    page: { mark: "h-[23.4px] w-[21.4px]", word: "text-[26px] ml-[15px] text-ink", color: "text-crimson" },
    sidebar: { mark: "h-[21.9px] w-5", word: "text-[24px] ml-[15.5px] text-ink", color: "text-crimson" },
    onRed: { mark: "h-[23.4px] w-[21.4px]", word: "text-[26px] ml-[15px] text-white", color: "text-white" },
  };

  let { look = "page" }: { look?: keyof typeof looks } = $props();
  const { mark, word, color } = $derived(looks[look]);
</script>

<span class="inline-flex items-center">
  <svg viewBox="0 0 21.4 23.4" class="ml-[3.5px] {mark} {color}" aria-hidden="true">
    <path fill="currentColor" d="M0 0h21.4v6.9L0 17.5zM21.4 10.9v12.5l-3.5-2.6-3.7 2.6-3.5-2.6-3.6 2.6-3.5-2.6L0 23.4v-2z" />
  </svg>
  <span class="display leading-none tracking-[-0.01em] {word}">Blade</span>
</span>
