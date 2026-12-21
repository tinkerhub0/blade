"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { compact, primary } from "@/components/ui";
import { BASE, useDemo } from "../../demo";
import { ReceiptScreen } from "../receipt-screen";

export default function DemoReceiptPage() {
  const { id } = useParams<{ id: string }>();
  const receipt = useDemo().state.receipts.find((item) => item.id === id);
  if (receipt) return <ReceiptScreen receipt={receipt} />;
  return (
    <>
      <h1 className="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">This receipt is gone</h1>
      <p className="mt-2 text-[17px] leading-6 text-muted">The demo starts over when you refresh the page.</p>
      <Link href={BASE} className={`${primary} ${compact} mt-6`}>
        Go to overview
      </Link>
    </>
  );
}
