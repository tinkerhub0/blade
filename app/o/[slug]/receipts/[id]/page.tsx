import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReceiptQueue } from "@/components/receipt-queue";
import { ReceiptReview } from "@/components/receipt-review";
import { getPendingReceipts, getReceipt, requireMember } from "@/lib/data";

export const metadata: Metadata = { title: "Receipt" };

export default async function ReceiptPage({ params }: PageProps<"/o/[slug]/receipts/[id]">) {
  const { slug, id } = await params;
  const { org, profile } = await requireMember(slug);
  const receipt = await getReceipt(org.id, id);
  if (!receipt) notFound();

  const reviewing = org.is_owner && receipt.status === "pending";
  return (
    <>
      <h1 className="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">
        {reviewing ? "Review receipts" : "Receipt"}
      </h1>
      {reviewing && (
        <ReceiptQueue base={`/o/${org.slug}`} receipts={await getPendingReceipts(org.id)} current={receipt.id} />
      )}
      <ReceiptReview org={org} receipt={receipt} userId={profile.id} />
    </>
  );
}
