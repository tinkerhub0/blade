import { rupees } from "@/lib/money";
import { shortDate } from "@/lib/text";

export type SentPayout = { id: string; at: string; to: string; what: string; amount: number };

export function SentPayouts({ sent }: { sent: SentPayout[] }) {
  const cell = "px-[18px] sm:border-t sm:border-[#e8e8ee]";
  return (
    <section className="mt-8">
      <h2 className="display text-[25px] leading-8">Already sent</h2>
      <div className="mt-4 overflow-hidden rounded-[16px] border border-line bg-white">
        <table className="block w-full text-left text-[16px] sm:table sm:table-fixed">
          <colgroup className="hidden sm:table-column-group">
            <col className="w-[16%]" />
            <col className="w-[28%]" />
            <col />
            <col className="w-[18%]" />
          </colgroup>
          <thead className="hidden sm:table-header-group">
            <tr className="h-[43px] text-[14.5px] text-muted [&>th]:px-[18px] [&>th]:font-medium">
              <th>Date</th>
              <th>To</th>
              <th>For</th>
              <th className="text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="block sm:table-row-group">
            {sent.map((row) => (
              <tr
                key={row.id}
                className="grid grid-cols-[1fr_auto] border-t border-[#e8e8ee] py-3 first:border-t-0 sm:table-row sm:h-[51.4px] sm:border-0"
              >
                <td className={`order-3 text-muted max-sm:text-[14px] ${cell}`}>{shortDate(row.at)}</td>
                <td className={`order-1 font-semibold sm:truncate ${cell}`}>{row.to}</td>
                <td className={`order-4 max-sm:text-right max-sm:text-[14px] max-sm:text-muted sm:truncate ${cell}`}>
                  {row.what}
                </td>
                <td className={`order-2 text-right font-semibold tabular-nums ${cell}`}>{rupees(row.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
