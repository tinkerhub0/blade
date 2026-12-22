<script lang="ts">
  import { Form, type LocalAction } from "#lib/forms.svelte.ts";
  import { rupees } from "#lib/money.ts";
  import { shortDate } from "#lib/text.ts";
  import type { Donation } from "#lib/types.ts";
  import { outlineStrong, primary } from "#lib/ui.ts";
  import FormMessage from "./FormMessage.svelte";

  let { donation, local }: { donation: Donation; local?: LocalAction } = $props();

  // svelte-ignore state_referenced_locally
  const form = new Form(`donation ${donation.id}`, { local });
  const button = "h-10 rounded-[10px] px-4 text-[15px]";
</script>

<li class="border-t border-line px-5 py-3">
  <form
    method="POST"
    action={form.local ? undefined : "?/answer"}
    {@attach form.enhance}
    class="flex flex-wrap items-center justify-between gap-x-4 gap-y-3"
  >
    <input type="hidden" name="form" value={form.key} />
    <input type="hidden" name="donation" value={donation.id} />
    <div class="min-w-0">
      <p class="text-[16px] leading-[22px] font-medium">
        {rupees(donation.amount)} from {donation.donor_name ?? "someone anonymous"}
      </p>
      <p class="text-[14.5px] leading-5 break-words text-muted">
        {shortDate(donation.created_at)} · note says Blade {donation.reference}{donation.message
          ? ` · “${donation.message}”`
          : ""}
      </p>
    </div>
    <div class="flex gap-2">
      <button name="answer" value="yes" disabled={form.pending} class="{primary} {button}">It arrived</button>
      <button name="answer" value="no" disabled={form.pending} class="{outlineStrong} {button}">It didn’t</button>
    </div>
  </form>
  <FormMessage state={form.state} class="mt-2" />
</li>
