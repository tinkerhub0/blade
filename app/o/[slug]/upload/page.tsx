import type { Metadata } from "next";
import { getMembers, getReceipt, getReceiptUrl, requireMember } from "@/lib/data";
import { groupDigits } from "@/lib/money";
import { firstName, today } from "@/lib/text";
import { UploadForm } from "./upload-form";

export const metadata: Metadata = { title: "Upload a receipt" };

export default async function UploadPage({ params, searchParams }: PageProps<"/o/[slug]/upload">) {
  const { org, profile } = await requireMember((await params).slug);
  const { fix } = await searchParams;
  const [members, sentBack] = await Promise.all([
    getMembers(org.id),
    typeof fix === "string" ? getReceipt(org.id, fix) : null,
  ]);
  const fixing = sentBack?.status === "sent_back" && sentBack.user_id === profile.id ? sentBack : null;

  return (
    <>
      <h1 className="display text-[32px] leading-10 max-sm:sr-only sm:pt-7 sm:text-[34px] lg:pt-9">
        {fixing ? "Fix your receipt" : "Upload a receipt"}
      </h1>
      <UploadForm
        org={{ id: org.id, slug: org.slug, name: org.name, isPublic: org.visibility === "public" }}
        userId={profile.id}
        reviewer={org.is_owner ? null : firstName(org.owner_name)}
        holding={members.find((member) => member.user_id === profile.id)?.holding ?? 0}
        today={today()}
        fixing={
          fixing && {
            id: fixing.id,
            amount: groupDigits((fixing.amount / 100).toFixed(fixing.amount % 100 ? 2 : 0)),
            title: fixing.title,
            date: fixing.receipt_date ?? "",
            note: fixing.review_note ?? "",
            isPdf: fixing.file_path.endsWith(".pdf"),
            url: await getReceiptUrl(fixing.file_path),
          }
        }
      />
    </>
  );
}
