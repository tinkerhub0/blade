<script lang="ts">
  import UploadForm from "#lib/components/UploadForm.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<h1 class="display text-[32px] leading-10 max-sm:sr-only sm:pt-7 sm:text-[34px] lg:pt-9">
  {data.upload.fixing ? "Fix your receipt" : "Upload a receipt"}
</h1>
{#key data.upload.fixing?.id}
  <UploadForm {...data.upload} />
{/key}
