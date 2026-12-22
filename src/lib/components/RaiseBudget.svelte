<script lang="ts">
  import { Form, type LocalAction } from "#lib/forms.svelte.ts";
  import { outlineStrong, primary } from "#lib/ui.ts";
  import FormMessage from "./FormMessage.svelte";
  import MoneyInput from "./MoneyInput.svelte";

  let { orgId, local }: { orgId: string; local?: LocalAction } = $props();

  let open = $state(false);
  let amount = $state("");
  // svelte-ignore state_referenced_locally
  const form = new Form("raise", {
    local,
    onOk() {
      open = false;
      amount = "";
    },
  });
</script>

{#if !open}
  <button type="button" onclick={() => (open = true)} class="link text-[16px] font-medium sm:ml-auto">
    Raise budget
  </button>
{:else}
  <form
    method="POST"
    action={form.local ? undefined : "?/raise"}
    {@attach form.enhance}
    class="w-full self-center sm:ml-auto sm:w-auto"
  >
    <input type="hidden" name="form" value={form.key} />
    <input type="hidden" name="org" value={orgId} />
    <label for="raise" class="block text-[15px] font-medium">Add to the budget</label>
    <div class="mt-1 flex gap-2">
      <MoneyInput
        id="raise"
        name="amount"
        bind:value={amount}
        autofocus
        look="h-11 w-36 rounded-[12px] border border-field bg-white px-3 text-[17px] font-medium"
      />
      <button disabled={form.pending} class="{primary} h-11 rounded-[12px] px-4 text-[16px]">Add</button>
      <button
        type="button"
        onclick={() => (open = false)}
        class="{outlineStrong} h-11 rounded-[12px] px-4 text-[16px]"
      >
        Cancel
      </button>
    </div>
    <FormMessage state={form.state} class="mt-2" />
  </form>
{/if}
