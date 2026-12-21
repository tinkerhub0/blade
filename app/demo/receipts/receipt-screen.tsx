"use client";

import { ReceiptDetails } from "@/components/receipt-details";
import { ReceiptQueue } from "@/components/receipt-queue";
import { pendingReceipts, readMembers, type State } from "../data";
import { BASE, useDemo } from "../demo";
import { Slip } from "../slip";

export function ReceiptScreen({ receipt }: { receipt: State["receipts"][number] }) {
  const { state, org, me, review } = useDemo();
  const reviewing = org.is_owner && receipt.status === "pending";
  return (
    <>
      <h1 className="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">
        {reviewing ? "Review receipts" : "Receipt"}
      </h1>
      {reviewing && <ReceiptQueue base={BASE} receipts={pendingReceipts(state)} current={receipt.id} />}
      <ReceiptDetails
        org={org}
        base={BASE}
        receipt={receipt}
        userId={me!}
        holding={readMembers(state).find((member) => member.user_id === receipt.user_id)!.holding}
        review={review}
        file={
          <div className="flex h-[420px] items-center justify-center overflow-hidden rounded-[20px] bg-desk px-6 lg:h-[610px]">
            <Slip slip={receipt.slip} amount={receipt.printed} />
          </div>
        }
      />
    </>
  );
}
