<script lang="ts">
  import DonationPanel, { type PayProps } from "#lib/components/DonationPanel.svelte";
  import PublicOrg from "#lib/components/PublicOrg.svelte";
  import { readLedger } from "#lib/demo/data.ts";
  import { BASE, DONATE, useDemo } from "#lib/demo/demo.svelte.ts";
  import { rupees } from "#lib/money.ts";
  import { firstName } from "#lib/text.ts";

  const demo = useDemo();
  const org = $derived(demo.org);
  const set = $derived(rupees(org.budget_set));
</script>

<!-- Blade shows a working UPI code here. The demo must never give anyone something they could really pay. -->
{#snippet pretendToPay({ pay, onAgain }: PayProps)}
  {const owner = $derived(firstName(pay.owner))}
  <div class="text-center" role="status">
    <h2 class="display text-[26px] leading-8">Pay {owner} {rupees(pay.amount)}</h2>
    <div
      class="mx-auto mt-6 flex size-[220px] items-center justify-center rounded-[16px] border-2 border-dashed border-field px-6 text-[16px] leading-6 text-muted"
    >
      A UPI QR code goes here. This is a demo, so there’s nothing to pay.
    </div>
    <p class="mt-6 text-[15px] leading-[22px] text-muted">
      The payment note would say <strong class="font-semibold text-ink">Blade {pay.reference}</strong> so {owner}
      can tell it’s yours. It joins the budget once they confirm it arrived.
    </p>
    <button type="button" onclick={onAgain} class="link mt-4 text-[16px] font-semibold">Donate again</button>
  </div>
{/snippet}

<PublicOrg {org} base={BASE} home={DONATE} entries={readLedger(demo.state, demo.me)}>
  <DonationPanel
    slug={org.slug}
    name={org.name}
    owner={org.owner_name}
    takesUpi
    set={org.budget_set}
    setLabel={org.raised ? `${set} set by ${firstName(org.owner_name)}` : `${set} starting budget`}
    donated={org.donated}
    donors={org.donors}
    local={demo.donate}
    pay={pretendToPay}
  />
</PublicOrg>
