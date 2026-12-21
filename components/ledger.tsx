import Link from "next/link";
import type { LedgerEntry } from "@/lib/data";
import { rupees } from "@/lib/money";
import { shortDate } from "@/lib/text";

const statuses: Record<string, { label: string; pill?: string; dim?: boolean }> = {
  needs_review: { label: "Needs review", pill: "bg-amber text-amber-ink" },
  sent_back: { label: "Sent back", dim: true },
  to_pay: { label: "Approved, to pay back", pill: "bg-blush text-wine" },
  from_advance: { label: "Paid from advance" },
  paid_back: { label: "Paid back" },
  own: { label: "Spent by the owner" },
  held: { label: "With member" },
  used: { label: "Used up" },
  received: { label: "Received" },
  set: { label: "Budget set" },
};

function describe(entry: LedgerEntry): { title: string; detail: string } {
  switch (entry.kind) {
    case "budget_start":
      return { title: "Starting budget", detail: `Set by ${entry.person}` };
    case "budget_raise":
      return { title: "Budget raised", detail: `By ${entry.person}` };
    case "donation":
      return {
        title: entry.person ? `Donation from ${entry.person}` : "Anonymous donation",
        detail: entry.message ? `“${entry.message}”` : "No message",
      };
    case "advance":
      return { title: `Advance to ${entry.person}`, detail: `${rupees(entry.amount)} sent ahead of spending` };
    default:
      return { title: entry.title ?? "", detail: entry.person ?? "" };
  }
}

function Amount({ entry }: { entry: LedgerEntry }) {
  if (entry.kind === "advance") return <span className="text-muted">{rupees(entry.amount)} held</span>;
  if (entry.kind !== "receipt") return <span className="font-semibold text-green">+{rupees(entry.amount)}</span>;
  if (entry.balance === null) {
    return <span className={`text-muted ${entry.status === "sent_back" ? "line-through" : ""}`}>{rupees(entry.amount)}</span>;
  }
  return <span className="font-semibold">−{rupees(entry.amount)}</span>;
}

/** `base` is the org's address, like /o/monsoon-hack. On phones each entry folds into two lines; from `sm` up it's the full table. */
export function Ledger({ entries, base }: { entries: LedgerEntry[]; base: string }) {
  const cell = "sm:border-t sm:border-[#e8e8ee] sm:px-4 sm:py-0";
  return (
    <div role="region" aria-label="Transactions" className="overflow-hidden rounded-[16px] border border-line bg-white">
      <table className="block w-full text-left sm:table sm:table-fixed">
        <colgroup className="hidden sm:table-column-group">
          <col className="w-[10%]" />
          <col className="w-[34%]" />
          <col />
          <col className="w-[15%]" />
          <col className="w-[15%]" />
        </colgroup>
        <thead className="hidden sm:table-header-group">
          <tr className="h-[43px] text-[14px] text-muted [&>th]:px-4 [&>th]:font-medium">
            <th>Date</th>
            <th>What</th>
            <th>Status</th>
            <th className="text-right">Amount</th>
            <th className="text-right">Balance</th>
          </tr>
        </thead>
        <tbody className="block sm:table-row-group">
          {entries.map((entry) => {
            const { title, detail } = describe(entry);
            const status = statuses[entry.status];
            return (
              <tr
                key={entry.id}
                className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-t border-[#e8e8ee] px-4 py-3 first:border-t-0 sm:table-row sm:h-[68.75px] sm:border-0 sm:p-0"
              >
                <td className={`order-3 text-[14px] text-muted tabular-nums sm:text-[16px] ${cell}`}>
                  {shortDate(entry.at)}
                  <span className="sm:hidden"> · {status.label}</span>
                </td>
                <td className={`order-1 min-w-0 ${cell}`}>
                  <span className="block text-[16px] leading-[22px] font-semibold break-words sm:truncate">{title}</span>
                  <span className="block text-[14px] leading-5 text-muted sm:truncate">
                    {detail}
                    {entry.receipt_id && (
                      <>
                        {" · "}
                        <Link href={`${base}/receipts/${entry.receipt_id}`} className="link">
                          Receipt
                        </Link>
                      </>
                    )}
                  </span>
                </td>
                <td className={`hidden sm:table-cell ${cell}`}>
                  {status.pill ? (
                    <span
                      className={`inline-flex h-7 items-center rounded-full px-[11px] text-[14px] font-semibold ${status.pill}`}
                    >
                      {status.label}
                    </span>
                  ) : (
                    <span className={status.dim ? "text-muted" : ""}>{status.label}</span>
                  )}
                </td>
                <td className={`order-2 text-right tabular-nums ${cell}`}>
                  <Amount entry={entry} />
                </td>
                <td
                  className={`order-4 text-right text-[14px] tabular-nums sm:text-[16px] ${cell} ${
                    entry.balance === null ? "text-muted" : "max-sm:text-muted"
                  }`}
                >
                  {entry.balance === null ? "Not yet" : rupees(entry.balance)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
