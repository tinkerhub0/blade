import type { Metadata } from "next";
import { ReceiptQueue } from "@/components/receipt-queue";
import { ReceiptReview } from "@/components/receipt-review";
import { getPendingReceipts, requireOwner } from "@/lib/data";

export const metadata: Metadata = { title: "Review receipts" };

export default async function ReviewReceiptsPage({ params }: PageProps<"/o/[slug]/receipts">) {
  const { org, profile } = await requireOwner((await params).slug);
  const pending = await getPendingReceipts(org.id);

  return (
    <>
      <h1 className="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Review receipts</h1>
      {pending.length === 0 ? (
        <div className="mt-6 rounded-[20px] border-2 border-dashed border-outline px-6 py-20 text-center">
          <p className="text-[20px] font-semibold">Nothing to review</p>
          <p className="mt-1 text-[16px] text-muted">New receipts show up here as people send them.</p>
        </div>
      ) : (
        <>
          <ReceiptQueue base={`/o/${org.slug}`} receipts={pending} current={pending[0].id} />
          <ReceiptReview org={org} receipt={pending[0]} userId={profile.id} />
        </>
      )}
    </>
  );
}
