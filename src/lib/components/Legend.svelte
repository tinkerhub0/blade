<script lang="ts">
  const items = [
    ["bg-ink", "Spent"],
    ["stripes-fine", "Held as advances"],
    ["bg-pink", "Free to spend"],
  ];
</script>

<ul class="flex flex-wrap gap-x-[22px] gap-y-2 text-[15px] text-muted">
  {#each items as [swatch, label] (label)}
    <li class="flex items-center gap-2">
      <span class="size-[14px] rounded-[4px] {swatch}"></span>
      {label}
    </li>
  {/each}
</ul>
