"use client";

import { pendingReceipts } from "../data";
import { useDemo } from "../demo";
import { ReceiptScreen } from "./receipt-screen";

export default function DemoReceiptsPage() {
  const [next] = pendingReceipts(useDemo().state);
  if (next) return <ReceiptScreen receipt={next} />;
  return (
    <>
      <h1 className="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Review receipts</h1>
      <div className="mt-6 rounded-[20px] border-2 border-dashed border-outline px-6 py-20 text-center">
        <p className="text-[20px] font-semibold">Nothing to review</p>
        <p className="mt-1 text-[16px] text-muted">Switch to Dev at the top to send another receipt.</p>
      </div>
    </>
  );
}
