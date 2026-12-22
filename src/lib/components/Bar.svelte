<script lang="ts">
  type Segment = { value: number; class: string };

  /** The one thick bar per budget. Segments share the width by value; empty ones disappear. */
  let { segments, size, label }: { segments: Segment[]; size: "lg" | "md" | "preview" | "sm"; label: string } =
    $props();

  const shapes = {
    lg: "h-[52px] gap-1 [&>*]:rounded-[4px] [&>:first-child]:rounded-l-[14px] [&>:last-child]:rounded-r-[14px]",
    md: "h-12 gap-1 [&>*]:rounded-[4px] [&>:first-child]:rounded-l-[14px] [&>:last-child]:rounded-r-[14px]",
    preview: "h-11 rounded-[14px] [&>*]:rounded-[14px]",
    sm: "h-[22px] gap-[3px] [&>*]:rounded-[3px] [&>:first-child]:rounded-l-[7px] [&>:last-child]:rounded-r-[7px]",
  };
  const shown = $derived(segments.filter((segment) => segment.value > 0));
</script>

<div role="img" aria-label={label} class="flex w-full {shapes[size]}">
  {#if shown.length === 0}
    <div class="grow bg-mist"></div>
  {/if}
  {#each shown as segment (segment.class)}
    <div class="bar-segment min-w-[6px] basis-0 {segment.class}" style:flex-grow={segment.value}></div>
  {/each}
</div>
