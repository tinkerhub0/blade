import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicOrg } from "@/components/public-org";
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

export default async function PublicPage({ params }: PageProps<"/d/[slug]">) {
  const org = await getOrg((await params).slug);
  if (!org || org.visibility !== "public") notFound();
  const entries = await getLedger(org.slug);
  const owner = firstName(org.owner_name);

  return (
    <PublicOrg
      org={org}
      base={`/o/${org.slug}`}
      home="/"
      entries={entries}
      join={<AskToJoin slug={org.slug} asked={org.has_requested} owner={owner} />}
    >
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
    </PublicOrg>
  );
}
