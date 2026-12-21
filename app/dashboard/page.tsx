import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { BudgetBar, Legend } from "@/components/bar";
import { Logo } from "@/components/logo";
import { compact, primary } from "@/components/ui";
import { getMyOrgs, type MyOrg } from "@/lib/data";
import { rupees } from "@/lib/money";
import { requireProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { count, list } from "@/lib/text";

export const metadata: Metadata = { title: "Dashboard" };

const sum = (orgs: MyOrg[], key: "owed_to_me" | "holding" | "i_owe") =>
  orgs.reduce((total, org) => total + org[key], 0);

export default async function DashboardPage() {
  const profile = await requireProfile("/dashboard");
  const supabase = await createClient();
  const [orgs, owedReceipts] = await Promise.all([
    getMyOrgs(),
    supabase
      .from("receipts")
      .select("title, org_id")
      .eq("user_id", profile.id)
      .eq("status", "approved")
      .gt("owed", 0)
      .is("paid_at", null),
  ]);
  if (owedReceipts.error) throw owedReceipts.error;

  const owed = sum(orgs, "owed_to_me");
  const owing = orgs.filter((org) => org.owed_to_me > 0).map((org) => org.name);
  const receipts = owedReceipts.data;
  const because =
    owed === 0
      ? "Nothing to collect right now."
      : receipts.length === 1
        ? `${owing[0]} approved your receipt for ${receipts[0].title}.`
        : `${list(owing)} approved ${count(receipts.length, "of your receipts", "of your receipts")}.`;

  return (
    <div className="mx-auto min-h-dvh max-w-[1120px] px-5 pt-6 pb-16 sm:px-8 lg:px-0 lg:pt-[28.5px]">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href="/payment-details" title="Your name and payment details" className="flex items-center gap-[10px]">
          <span className="max-w-[45vw] truncate text-[16px] font-medium">{profile.name}</span>
          <Avatar name={profile.name} size={40} />
        </Link>
      </header>

      <main>
        <section className="mt-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-8 lg:mt-[47.5px]">
          <div>
            <h1 className="text-[18px] leading-7 text-muted">You&rsquo;re owed</h1>
            <p className="figure text-[72px] leading-[0.95] tracking-[-0.045em] sm:text-[100px]">{rupees(owed)}</p>
            <p className="mt-[9.5px] text-[17px] leading-6">{because}</p>
          </div>
          <dl className="flex gap-10">
            {[
              ["Advance you’re holding", sum(orgs, "holding")] as const,
              ["You need to pay others", sum(orgs, "i_owe")] as const,
            ].map(([label, amount]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="mt-[3px] text-[16px] leading-6 text-muted">{label}</dt>
                <dd className="text-[26px] leading-8 font-semibold">{rupees(amount)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-12 lg:mt-[45px]">
          <div className="flex items-center justify-between gap-4">
            <h2 className="display text-[24px] leading-8 sm:text-[28px]">Your orgs and events</h2>
            <Link href="/new" className={`${primary} ${compact} shrink-0`}>
              Create an org
            </Link>
          </div>
          {orgs.length === 0 ? (
            <div className="mt-4 rounded-[20px] border-2 border-dashed border-outline px-6 py-14 text-center">
              <p className="text-[20px] font-semibold">You&rsquo;re not in any orgs yet</p>
              <p className="mt-1 text-[16px] text-muted">
                Create one for your event, or open an invite link someone sent you.
              </p>
            </div>
          ) : (
            <>
              <ul className="mt-[15px] grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
                {orgs.map((org) => (
                  <li key={org.id}>
                    <OrgCard org={org} />
                  </li>
                ))}
              </ul>
              <div className="mt-[15px]">
                <Legend />
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

/** The one thing in this org that most needs doing, and whether it's yours to do. */
function status(org: MyOrg): { text: string; urgent: boolean } {
  if (org.to_review > 0) return { text: `${count(org.to_review, "receipt")} to review`, urgent: true };
  if (org.to_confirm > 0) return { text: `${count(org.to_confirm, "donation")} to confirm`, urgent: true };
  if (org.to_join > 0) return { text: `${count(org.to_join, "person", "people")} asking to join`, urgent: true };
  if (org.i_owe > 0) return { text: `${rupees(org.i_owe)} to pay back`, urgent: true };
  if (org.to_fix > 0) return { text: `${count(org.to_fix, "receipt")} sent back to you`, urgent: true };
  if (org.owed_to_me > 0) return { text: `Owes you ${rupees(org.owed_to_me)}`, urgent: false };
  if (org.holding > 0) return { text: `You hold a ${rupees(org.holding)} advance`, urgent: false };
  return { text: "Nothing waiting on you", urgent: false };
}

function OrgCard({ org }: { org: MyOrg }) {
  const { text, urgent } = status(org);
  return (
    <Link
      href={`/o/${org.slug}`}
      className={`block h-full rounded-[20px] bg-white px-[22px] pt-[21px] pb-[21px] ${
        urgent ? "border-2 border-ink" : "border border-line p-[1px] px-[23px] pt-[22px] pb-[22px] hover:border-field"
      }`}
    >
      <h3 className="truncate text-[21px] leading-8 font-semibold">{org.name}</h3>
      <p className="text-[16px] leading-[22px] text-muted">
        {org.is_owner ? "Owner" : "Member"} · {org.visibility === "public" ? "Public" : "Invite only"}
      </p>
      <p className="mt-[21px] flex flex-wrap items-baseline gap-x-1">
        <span className="figure text-[46px]">{rupees(org.balance)}</span>
        <span className="text-[16px] text-muted">left of {rupees(org.budget)}</span>
      </p>
      <div className="mt-[22px]">
        <BudgetBar size="sm" spent={org.spent} held={org.held} free={org.free} />
      </div>
      <p className={`mt-[22px] text-[16px] leading-6 font-semibold ${urgent ? "text-crimson-dark" : ""}`}>{text}</p>
    </Link>
  );
}
