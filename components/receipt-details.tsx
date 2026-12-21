import Link from "next/link";
import type { Org, Receipt } from "@/lib/data";
import { rupees } from "@/lib/money";
import { firstName, shortDate } from "@/lib/text";
import type { FormAction } from "./form";
import { ReviewForm } from "./review-form";
import { primary } from "./ui";

/** The file on the left, the numbers on the right. Owners can decide; everyone else can read. */
export function ReceiptDetails({
  org,
  base,
  receipt,
  userId,
  holding,
  file,
  review,
}: {
  org: Org;
  base: string;
  receipt: Receipt;
  userId: string;
  /** The advance whoever sent it still has. */
  holding: number;
  file: React.ReactNode;
  review?: FormAction;
}) {
  const mine = receipt.user_id === userId;
  const ownersOwn = receipt.user_id === org.owner_id;
  const first = firstName(receipt.name);
  const pending = receipt.status === "pending";
  const fromAdvance = pending ? Math.min(holding, receipt.amount) : receipt.from_advance;
  const owed = receipt.amount - fromAdvance;

  const rows: [string, string][] = [];
  if (pending) rows.push(["Budget balance", `${rupees(org.balance)} → ${rupees(org.balance - receipt.amount)}`]);
  if (receipt.status !== "sent_back") {
    if (!ownersOwn) {
      rows.push(["Taken from advance", fromAdvance > 0 ? rupees(fromAdvance) : pending ? "No advance held" : "None"]);
    }
    rows.push(
      ownersOwn
        ? ["Owed", "Nothing, the owner spent it"]
        : [
            receipt.paid_at
              ? `Paid back ${shortDate(receipt.paid_at)}`
              : org.is_owner
                ? `You ${pending ? "will owe" : "owe"} ${first}`
                : pending
                  ? "To pay back"
                  : "Still to pay back",
            rupees(owed),
          ],
    );
    if (receipt.payment_reference) rows.push(["Payment reference", receipt.payment_reference]);
  }
  if (!pending) rows.push([receipt.status === "approved" ? "Approved" : "Sent back", shortDate(receipt.decided_at!)]);

  return (
    <div className="mt-6 grid gap-7 lg:grid-cols-2">
      {file}
      <div>
        <p className="text-[16px] leading-[22px] text-muted">{mine ? "You claimed" : `${receipt.name} claims`}</p>
        <h2 className="figure mt-px text-[56px] break-words sm:text-[64px]">{rupees(receipt.amount)}</h2>
        <p className="mt-[8px] text-[17px] leading-6 break-words">
          “{receipt.title}”
          {receipt.receipt_date && <span className="text-muted"> · {shortDate(receipt.receipt_date)}</span>}
        </p>
        <dl className="mt-[21.5px] rounded-[16px] border border-line bg-white px-5 py-[3.5px]">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="flex min-h-[51px] items-center justify-between gap-4 border-t border-mist py-2 text-[16px] first:border-t-0"
            >
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-semibold break-words">{value}</dd>
            </div>
          ))}
        </dl>

        {receipt.status === "sent_back" && (
          <div className="mt-5 rounded-[16px] bg-amber px-5 py-4 text-amber-ink">
            <p className="text-[15px] font-semibold">Note from {firstName(org.owner_name)}</p>
            <p className="mt-1 text-[16px] break-words">{receipt.review_note}</p>
          </div>
        )}
        {receipt.status === "sent_back" && mine && (
          <Link href={`${base}/upload?fix=${receipt.id}`}
            className={`${primary} mt-4 h-[52px] w-full rounded-[12px] text-[17px]`}
          >
            Fix and send again
          </Link>
        )}
        {pending && org.is_owner && (
          <ReviewForm
            key={receipt.id}
            slug={org.slug}
            receiptId={receipt.id}
            person={mine ? null : first}
            amount={receipt.amount}
            action={review}
          />
        )}
        {pending && !org.is_owner && (
          <p className="mt-5 text-[16px] text-muted">Waiting for {firstName(org.owner_name)} to review it.</p>
        )}
      </div>
    </div>
  );
}
