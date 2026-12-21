import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LabelledBudgetBar } from "@/components/bar";
import { Ledger } from "@/components/ledger";
import { Logo } from "@/components/logo";
import { getLedger, getOrg } from "@/lib/data";
import { rupees } from "@/lib/money";
import { firstName } from "@/lib/text";
import { AskToJoin } from "./ask-to-join";
import { DonationPanel } from "./donation-panel";

export async function generateMetadata({ params }: PageProps<"/d/[slug]">): Promise<Metadata> {
  const org = await getOrg((await params).slug);
  if (!org || org.visibility !== "public") return { title: "Not found" };
  return {
    title: `Chip in for ${org.name}`,
    description: `See every transaction in the ${org.name} budget, and donate to it.`,
  };
}

/** The page anyone can open for a public org: donate up top, the whole ledger underneath. */
export default async function PublicPage({ params }: PageProps<"/d/[slug]">) {
  const org = await getOrg((await params).slug);
  if (!org || org.visibility !== "public") notFound();
  const entries = await getLedger(org.slug);
  const owner = firstName(org.owner_name);

  return (
    <main>
      <div className="bg-crimson text-white">
        <div className="mx-auto max-w-[1140px] px-5 pt-6 pb-14 sm:px-8 lg:px-0 lg:pt-10 lg:pb-[90px]">
          <header className="flex items-center justify-between gap-4 text-[17px] font-semibold">
            <Link href="/" aria-label="Blade">
              <Logo look="onRed" />
            </Link>
            {org.is_member ? (
              <Link href={`/o/${org.slug}`} className="underline underline-offset-4">
                Back to {org.name}
              </Link>
            ) : (
              <AskToJoin slug={org.slug} asked={org.has_requested} owner={owner} />
            )}
          </header>
          <DonationPanel
            slug={org.slug}
            name={org.name}
            owner={org.owner_name}
            takesUpi={org.owner_takes_upi}
            set={org.budget_set}
            setLabel={org.raised ? `${rupees(org.budget_set)} set by ${owner}` : `${rupees(org.budget_set)} starting budget`}
            donated={org.donated}
            donors={org.donors}
          />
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
            <Ledger entries={org.is_member ? asOutsider(entries) : entries} slug={org.slug} />
          </div>
        </section>
      </div>
    </main>
  );
}

/** Members get a true preview: the database only trims these for people outside the org. */
function asOutsider(entries: Awaited<ReturnType<typeof getLedger>>) {
  return entries.filter((entry) => entry.status !== "sent_back").map((entry) => ({ ...entry, receipt_id: null }));
}
