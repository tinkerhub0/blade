"use client";

import { DonationPanel, type PayProps } from "@/app/d/[slug]/donation-panel";
import { PublicOrg } from "@/components/public-org";
import { rupees } from "@/lib/money";
import { firstName } from "@/lib/text";
import { readLedger } from "../data";
import { BASE, DONATE, useDemo } from "../demo";

export default function DemoDonatePage() {
  const { state, org, me, donate } = useDemo();
  const set = rupees(org.budget_set);
  return (
    <PublicOrg org={org} base={BASE} home={DONATE} entries={readLedger(state, me)}>
      <DonationPanel
        slug={org.slug}
        name={org.name}
        owner={org.owner_name}
        takesUpi
        set={org.budget_set}
        setLabel={org.raised ? `${set} set by ${firstName(org.owner_name)}` : `${set} starting budget`}
        donated={org.donated}
        donors={org.donors}
        action={donate}
        Pay={PretendToPay}
      />
    </PublicOrg>
  );
}

/** Blade shows a working UPI code here. The demo must never give anyone something they could really pay. */
function PretendToPay({ pay, onAgain }: PayProps) {
  const owner = firstName(pay.owner);
  return (
    <div className="text-center" role="status">
      <h2 className="display text-[26px] leading-8">
        Pay {owner} {rupees(pay.amount)}
      </h2>
      <div className="mx-auto mt-6 flex size-[220px] items-center justify-center rounded-[16px] border-2 border-dashed border-field px-6 text-[16px] leading-6 text-muted">
        A UPI QR code goes here. This is a demo, so there&rsquo;s nothing to pay.
      </div>
      <p className="mt-6 text-[15px] leading-[22px] text-muted">
        The payment note would say <strong className="font-semibold text-ink">Blade {pay.reference}</strong> so {owner}{" "}
        can tell it&rsquo;s yours. It joins the budget once they confirm it arrived.
      </p>
      <button type="button" onClick={onAgain} className="link mt-4 text-[16px] font-semibold">
        Donate again
      </button>
    </div>
  );
}
