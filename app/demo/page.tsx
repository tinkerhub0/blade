"use client";

import { Overview } from "@/components/overview";
import { memberCards, ownerCards } from "@/lib/tasks";
import { owed, pendingDonations, pendingReceipts, readLedger, readMembers } from "./data";
import { BASE, DONATE, useDemo } from "./demo";

export default function DemoOverviewPage() {
  const { state, org, me, raise, answer } = useDemo();
  const sentBack = state.receipts.filter((receipt) => receipt.user_id === me && receipt.status === "sent_back");
  const member = readMembers(state).find(({ user_id }) => user_id === me);
  return (
    <Overview
      org={org}
      base={BASE}
      donationPage={DONATE}
      entries={readLedger(state, me)}
      cards={
        org.is_owner
          ? ownerCards(org, BASE, pendingReceipts(state), owed(state), [])
          : memberCards(org, BASE, member, sentBack)
      }
      donations={org.is_owner ? pendingDonations(state) : []}
      raise={raise}
      answer={answer}
    />
  );
}
