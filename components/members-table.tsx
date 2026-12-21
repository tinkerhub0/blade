import Link from "next/link";
import type { Member } from "@/lib/data";
import { rupees } from "@/lib/money";

export function MembersTable({
  members,
  userId,
  isOwner,
  base,
}: {
  members: Member[];
  userId: string;
  isOwner: boolean;
  base: string;
}) {
  const total = (key: "given" | "used" | "holding" | "owed") => members.reduce((sum, member) => sum + member[key], 0);
  const number = "text-right tabular-nums sm:px-[18px]";
  return (
    <div className="mt-[30.5px] overflow-hidden rounded-[20px] border border-line bg-white">
      <table className="block w-full text-left text-[16px] sm:table sm:table-fixed">
        <colgroup className="hidden sm:table-column-group">
          <col />
          <col className="w-[17%]" />
          <col className="w-[16%]" />
          <col className="w-[17%]" />
          <col className="w-[16%]" />
        </colgroup>
        <thead className="hidden sm:table-header-group">
          <tr className="h-[43px] text-[14.5px] text-muted [&>th]:px-[18px] [&>th]:font-medium [&>th:not(:first-child)]:text-right">
            <th>Person</th>
            <th>Advance given</th>
            <th>Used</th>
            <th>Still holding</th>
            <th>Owed to them</th>
          </tr>
        </thead>
        <tbody className="block sm:table-row-group">
          {members.map((member) => (
            <tr
              key={member.user_id}
              className="block border-t border-[#e8e8ee] px-4 py-3 first:border-t-0 sm:table-row sm:h-[72.6px] sm:border-0 [&>td]:sm:border-t [&>td]:sm:border-[#e8e8ee]"
            >
              <td className="block sm:table-cell sm:px-[18px]">
                <span className="block font-semibold sm:truncate sm:leading-[22px]">{member.name}</span>
                <span className="block text-[14.5px] leading-5 text-muted">
                  {describe(member, member.user_id === userId)}
                </span>
              </td>
              <Cell label="Advance given" className={number}>
                {member.given > 0 && rupees(member.given)}
              </Cell>
              <Cell label="Used" className={number}>
                {member.given > 0 && rupees(member.used)}
              </Cell>
              <Cell label="Still holding" className={number}>
                {member.holding > 0 ? (
                  <span className="inline-flex h-[30px] items-center rounded-full bg-blush px-[11px] font-semibold text-wine sm:-mr-0">
                    {rupees(member.holding)}
                  </span>
                ) : (
                  member.given > 0 && rupees(0)
                )}
              </Cell>
              <Cell label="Owed to them" className={number}>
                {member.owed > 0 &&
                  (isOwner ? (
                    <Link href={`${base}/payouts`} className="link font-semibold">
                      {rupees(member.owed)}
                    </Link>
                  ) : (
                    <span className="font-semibold">{rupees(member.owed)}</span>
                  ))}
              </Cell>
            </tr>
          ))}
        </tbody>
        <tfoot className="hidden sm:table-footer-group">
          <tr className="h-[53px] bg-paper font-semibold [&>td]:border-t [&>td]:border-[#e8e8ee]">
            <td className="px-[18px]">Total</td>
            <td className={number}>{rupees(total("given"))}</td>
            <td className={number}>{rupees(total("used"))}</td>
            <td className={number}>{rupees(total("holding"))}</td>
            <td className={number}>{rupees(total("owed"))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function Cell({ label, className, children }: { label: string; className: string; children: React.ReactNode }) {
  const empty = !children;
  return (
    <td
      className={`${className} sm:table-cell ${
        empty ? "hidden text-muted" : "flex items-center justify-between py-[2px] sm:py-0"
      }`}
    >
      {!empty && <span className="text-[14.5px] text-muted sm:hidden">{label}</span>}
      {empty ? "–" : children}
    </td>
  );
}

function describe(member: Member, you: boolean) {
  const { approved, in_review } = member;
  const receipts =
    approved && in_review
      ? `${approved} approved, ${in_review} in review`
      : approved
        ? `${approved} ${approved === 1 ? "receipt" : "receipts"} approved`
        : in_review
          ? `${in_review} ${in_review === 1 ? "receipt" : "receipts"} in review`
          : "No receipts yet";
  if (member.is_owner) return you ? "Owner, you" : "Owner";
  return you ? `You · ${receipts}` : receipts;
}
