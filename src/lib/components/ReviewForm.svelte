<script lang="ts">
  import { Form, type LocalAction } from "#lib/forms.svelte.ts";
  import { rupees } from "#lib/money.ts";
  import { inputForm, outlineStrong, primary } from "#lib/ui.ts";
  import FormMessage from "./FormMessage.svelte";

  let {
    receiptId,
    person,
    amount,
    local,
  }: {
    receiptId: string;
    /** First name of whoever sent it, or null when it's your own. */
    person: string | null;
    amount: number;
    local?: LocalAction;
  } = $props();

  // svelte-ignore state_referenced_locally
  const form = new Form("review", { local });
</script>

<form method="POST" action={form.local ? undefined : "?/review"} {@attach form.enhance} class="mt-[21px]">
  <input type="hidden" name="form" value={form.key} />
  <input type="hidden" name="receipt" value={receiptId} />
  <label for="note" class="block text-[16px] font-medium">
    Note to {person ?? "yourself"} (needed if you send it back)
  </label>
  <!-- Enter would press the first button, and approving someone because you were typing a note is a bad surprise. -->
  <input
    id="note"
    name="note"
    maxlength={300}
    autocomplete="off"
    onkeydown={(event) => event.key === "Enter" && event.preventDefault()}
    placeholder="e.g. The total is cut off, can you retake it?"
    class="{inputForm} mt-[5px] h-12 px-[14px] text-[16px]"
  />
  <FormMessage state={form.state} class="mt-3" />
  <div class="mt-[14px] flex gap-[10px]">
    <button
      name="decision"
      value="approve"
      disabled={form.pending}
      class="{primary} h-[52px] flex-[284] rounded-[12px] text-[17px] font-bold"
    >
      Approve {rupees(amount)}
    </button>
    <button
      name="decision"
      value="send_back"
      disabled={form.pending}
      class="{outlineStrong} h-[52px] flex-[172] rounded-[12px] text-[17px] text-muted"
    >
      Send back
    </button>
  </div>
</form>
