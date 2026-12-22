<script lang="ts">
  /** `url` is a private link that stops working after an hour, or null when it couldn't be made. */
  let { url, path, title }: { url: string | null; path: string; title: string } = $props();

  const frame = "flex h-[420px] items-center justify-center overflow-hidden rounded-[20px] bg-desk lg:h-[610px]";
</script>

{#if !url}
  <div class="{frame} px-6 text-center text-muted">We couldn’t open this file. Refresh to try again.</div>
{:else if path.endsWith(".pdf")}
  <div>
    <iframe src={url} title="Receipt for {title}" class="{frame} w-full"></iframe>
    <a href={url} target="_blank" rel="noreferrer" class="link mt-2 inline-block text-[15px]">Open the PDF</a>
  </div>
{:else}
  <a href={url} target="_blank" rel="noreferrer" title="Open full size" class={frame}>
    <img src={url} alt="Receipt for {title}" class="max-h-full max-w-full object-contain" />
  </a>
{/if}
