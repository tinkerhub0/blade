<script lang="ts">
  import { Form, post } from "#lib/forms.svelte.ts";
  import type { Visibility } from "#lib/types.ts";
  import { card, outlineStrong } from "#lib/ui.ts";
  import CopyButton from "./CopyButton.svelte";
  import FormMessage from "./FormMessage.svelte";
  import Segmented from "./Segmented.svelte";

  let { orgId, visibility, invitePath }: { orgId: string; visibility: Visibility; invitePath: string } = $props();

  const form = new Form("visibility");
  /** What was just picked, shown until the server has answered and the page has the real value. */
  let picked = $state<Visibility | null>(null);
  const shown = $derived(picked ?? visibility);

  async function change(next: Visibility) {
    if (next === shown || form.pending) return;
    const data = new FormData();
    data.set("form", form.key);
    data.set("org", orgId);
    data.set("visibility", next);
    picked = next;
    form.pending = true;
    try {
      await form.apply(await post("?/visibility", data));
    } finally {
      picked = null;
      form.pending = false;
    }
  }
</script>

<section class="{card} px-5 pt-6 pb-[26px] sm:px-[26px]">
  <h2 class="display text-[25px] leading-9">Who can join</h2>
  <Segmented
    small
    class="mt-[17px]"
    label="Who can join"
    value={shown}
    onchange={change}
    disabled={form.pending}
    options={[
      { value: "public", label: "Public" },
      { value: "invite", label: "Invite only" },
    ]}
  />
  <p class="mt-[18px] text-[16px] leading-[22.5px]">
    {shown === "public"
      ? "Anyone with the link can see transactions, donate, or ask to join. Only members can open receipts."
      : "Hidden. People can only join with your invite link, and only members see anything."}
  </p>
  <FormMessage state={form.state} class="mt-3" />
  <CopyButton
    path={invitePath}
    done="Invite link copied"
    class="{outlineStrong} mt-[18.5px] h-[50px] w-full rounded-[12px] text-[17px]"
  >
    Copy invite link
  </CopyButton>
</section>
