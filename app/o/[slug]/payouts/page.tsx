import type { Metadata } from "next";
import { getOwed, requireOwner } from "@/lib/data";
import { rupees } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import { shortDate } from "@/lib/text";
import { PayoutCard } from "./payout-card";

export const metadata: Metadata = { title: "Payouts" };

export default async function PayoutsPage({ params }: PageProps<"/o/[slug]/payouts">) {
  const { org } = await requireOwner((await params).slug);
  const supabase = await createClient();
  const owed = await getOwed(org.id);

  const [details, advances, paid] = await Promise.all([
    supabase
      .from("payment_details")
      .select("*")
      .in(
        "user_id",
        owed.map((person) => person.userId),
      ),
    supabase
      .from("advances")
      .select("id, amount, created_at, org_members!inner(profiles!inner(name))")
      .eq("org_id", org.id),
    supabase
      .from("receipts")
      .select("id, title, owed, paid_at, org_members!inner(profiles!inner(name))")
      .eq("org_id", org.id)
      .neq("user_id", org.owner_id)
      .not("paid_at", "is", null),
  ]);
  if (details.error) throw details.error;
  if (advances.error) throw advances.error;
  if (paid.error) throw paid.error;

  const sent = [
    ...advances.data.map((advance) => ({
      id: advance.id,
      at: advance.created_at,
      to: advance.org_members.profiles.name,
      what: "Advance",
      amount: advance.amount as number,
    })),
    ...paid.data.map((receipt) => ({
      id: receipt.id,
      at: receipt.paid_at!,
      to: receipt.org_members.profiles.name,
      what: receipt.title,
      amount: receipt.owed,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const cell = "px-[18px] sm:border-t sm:border-[#e8e8ee]";
  return (
    <>
      <h1 className="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Payouts</h1>
      <p className="mt-[9px] max-w-[660px] text-[17px] leading-6 text-muted">
        Pay people from your own UPI or bank app, then mark it here so everyone can see it&rsquo;s settled.
      </p>

      <div className="mt-8 space-y-4 lg:mt-[33px]">
        {owed.length === 0 && (
          <div className="rounded-[20px] border-2 border-dashed border-outline px-6 py-14 text-center">
            <p className="text-[20px] font-semibold">Everyone&rsquo;s paid back</p>
            <p className="mt-1 text-[16px] text-muted">People you owe show up here once you approve their receipts.</p>
          </div>
        )}
        {owed.map((person) => (
          <PayoutCard
            key={person.userId + person.total}
            slug={org.slug}
            orgId={org.id}
            name={person.name}
            total={person.total}
            receipts={person.receipts.map((receipt) => ({
              id: receipt.id,
              title: receipt.title,
              owed: receipt.owed,
              approved: receipt.decided_at!,
            }))}
            details={details.data.find((row) => row.user_id === person.userId) ?? null}
          />
        ))}
      </div>

      {sent.length > 0 && (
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
      )}
    </>
  );
}
