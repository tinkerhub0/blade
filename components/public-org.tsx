import Link from "next/link";
import type { LedgerEntry, Org } from "@/lib/data";
import { rupees } from "@/lib/money";
import { LabelledBudgetBar } from "./bar";
import { Ledger } from "./ledger";
import { Logo } from "./logo";

/** The page anyone can open for a public org: donate up top, the whole ledger underneath. */
export function PublicOrg({
  org,
  base,
  home,
  entries,
  join,
  children,
}: {
  org: Org;
  base: string;
  home: string;
  entries: LedgerEntry[];
  /** What people outside the org get in the corner. */
  join?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main>
      <div className="bg-crimson text-white">
        <div className="mx-auto max-w-[1140px] px-5 pt-6 pb-14 sm:px-8 lg:px-0 lg:pt-10 lg:pb-[90px]">
          <header className="flex items-center justify-between gap-4 text-[17px] font-semibold">
            <Link href={home} aria-label="Blade">
              <Logo look="onRed" />
            </Link>
            {org.is_member ? (
              <Link href={base} className="underline underline-offset-4">
                Back to {org.name}
              </Link>
            ) : (
              join
            )}
          </header>
          {children}
        </div>
      </div>

      <div className="mx-auto max-w-[1140px] px-5 py-12 sm:px-8 lg:px-0 lg:py-16">
        <section aria-label="Budget">
          <div className="flex flex-wrap items-baseline gap-x-4">
            <h2 className="figure text-[52px] sm:text-[72px]">{rupees(org.balance)}</h2>
            <p className="text-[18px] text-muted sm:text-[20px]">left of {rupees(org.budget_set + org.donated)}</p>
          </div>
          <div className="mt-5">
            <LabelledBudgetBar spent={org.spent} held={org.held} free={org.free} />
          </div>
        </section>
        <section className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className="display text-[25px] leading-8">Transactions</h2>
            <p className="text-[15px] text-muted">
              {org.is_member ? "This is what anyone can see" : "Receipts are for members only"}
            </p>
          </div>
          <div className="mt-[15px]">
            <Ledger entries={org.is_member ? asOutsider(entries) : entries} base={base} />
          </div>
        </section>
      </div>
    </main>
  );
}

/** Members get a true preview: the database only trims these for people outside the org. */
function asOutsider(entries: LedgerEntry[]) {
  return entries.filter((entry) => entry.status !== "sent_back").map((entry) => ({ ...entry, receipt_id: null }));
}
