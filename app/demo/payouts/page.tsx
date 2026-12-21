"use client";

import { PayoutCard } from "@/app/o/[slug]/payouts/payout-card";
import { SentPayouts } from "@/components/sent-payouts";
import { owed, paymentDetails, readSent } from "../data";
import { BASE, useDemo } from "../demo";

export default function DemoPayoutsPage() {
  const { state, pay } = useDemo();
  const people = owed(state);
  return (
    <>
      <h1 className="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Payouts</h1>
      <p className="mt-[9px] max-w-[660px] text-[17px] leading-6 text-muted">
        Pay people from your own UPI or bank app, then mark it here so everyone can see it&rsquo;s settled.
      </p>
      <div className="mt-8 space-y-4 lg:mt-[33px]">
        {people.length === 0 && (
          <div className="rounded-[20px] border-2 border-dashed border-outline px-6 py-14 text-center">
            <p className="text-[20px] font-semibold">Everyone&rsquo;s paid back</p>
            <p className="mt-1 text-[16px] text-muted">People you owe show up here once you approve their receipts.</p>
          </div>
        )}
        {people.map((person) => (
          <PayoutCard
            key={person.userId + person.total}
            base={BASE}
            orgId=""
            name={person.name}
            total={person.total}
            receipts={person.receipts.map((receipt) => ({
              id: receipt.id,
              title: receipt.title,
              owed: receipt.owed,
              approved: receipt.decided_at!,
            }))}
            details={paymentDetails[person.userId]}
            action={pay}
          />
        ))}
      </div>
      <SentPayouts sent={readSent(state)} />
    </>
  );
}
