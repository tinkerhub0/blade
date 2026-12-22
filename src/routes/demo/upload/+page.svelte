<script lang="ts">
  import { page } from "$app/state";
  import { useDemo } from "#lib/demo/demo.svelte.ts";
  import UploadScreen from "#lib/demo/UploadScreen.svelte";

  const demo = useDemo();
  const fixing = $derived.by(() => {
    const id = page.url.searchParams.get("fix");
    return demo.state.receipts.find(
      (receipt) => receipt.id === id && receipt.user_id === demo.me && receipt.status === "sent_back",
    );
  });
</script>

{#key fixing?.id ?? demo.me}
  <UploadScreen {fixing} />
{/key}
