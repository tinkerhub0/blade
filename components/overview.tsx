import Link from "next/link";
import { DonationsToConfirm, type Donation } from "@/app/o/[slug]/donations-to-confirm";
import { RaiseBudget } from "@/app/o/[slug]/raise-budget";
import type { LedgerEntry, Org } from "@/lib/data";
import { rupees } from "@/lib/money";
import { ActionCard, type ActionCardProps } from "./action-card";
import { LabelledBudgetBar } from "./bar";
import { CopyButton } from "./copy-button";
import type { FormAction } from "./form";
import { Ledger } from "./ledger";
import { compact, outline, primary } from "./ui";

export function Overview({
  org,
  base,
  donationPage,
  entries,
  cards,
  donations,
  raise,
  answer,
}: {
  org: Org;
  base: string;
  donationPage: string;
  entries: LedgerEntry[];
  cards: ActionCardProps[];
  donations: Donation[];
  raise?: FormAction;
  answer?: FormAction;
}) {
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-7 lg:pt-8">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="display text-[30px] leading-[1.1] break-words sm:text-[34px]">{org.name}</h1>
          <span className="flex h-[29px] items-center rounded-full border border-outline px-[11px] text-[14px] font-medium">
            {org.visibility === "public" ? "Public org" : "Invite only"}
          </span>
        </div>
        <div className="flex gap-[10px] max-sm:w-full">
          {org.visibility === "public" && (
            <CopyButton
              path={donationPage}
              done="Link copied"
              className={`${outline} ${compact} max-sm:flex-[1.3] max-sm:px-2 sm:min-w-[188px]`}
            >
              Share donation page
            </CopyButton>
          )}
          <Link href={`${base}/upload`} className={`${primary} ${compact} font-bold max-sm:flex-1 max-sm:px-2`}>
            Upload receipt
          </Link>
        </div>
      </header>

      <section aria-label="Budget" className="mt-9 lg:mt-[32.5px]">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <p className="figure text-[68px] tracking-[-0.045em] sm:text-[100px]">{rupees(org.balance)}</p>
          <p className="text-[18px] text-muted sm:text-[20px]">left of {rupees(org.budget_set + org.donated)}</p>
          {org.is_owner && <RaiseBudget orgId={org.id} action={raise} />}
        </div>
        <div className="mt-6 lg:mt-5">
          <LabelledBudgetBar spent={org.spent} held={org.held} free={org.free} />
        </div>
      </section>

      {cards.length > 0 && (
        <div className={`mt-9 grid gap-4 ${cards.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {cards.map((card) => (
            <ActionCard key={card.title} {...card} />
          ))}
        </div>
      )}
      {donations.length > 0 && <DonationsToConfirm donations={donations} action={answer} />}

      <section className="mt-[36.5px]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 className="display text-[24px] leading-8 tracking-[-0.01em]">Transactions</h2>
          <p className="text-[15px] text-muted">
            {org.visibility === "public"
              ? `Anyone can see entries. ${org.members === 1 ? "Only you" : `The ${org.members} members`} can open receipts`
              : org.members === 1
                ? "Everyone who joins can see every entry and receipt"
                : `${org.members === 2 ? "Both" : `All ${org.members}`} members can see every entry and receipt`}
          </p>
        </div>
        <div className="mt-[15px]">
          <Ledger entries={entries} base={base} />
        </div>
      </section>
    </>
  );
}
