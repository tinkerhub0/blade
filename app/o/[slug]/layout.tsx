import type { Metadata } from "next";
import { Sidebar } from "@/components/sidebar";
import { getMyOrgs, getOwed, getPendingReceipts, requireMember, getOrg } from "@/lib/data";

export async function generateMetadata({ params }: LayoutProps<"/o/[slug]">): Promise<Metadata> {
  const org = await getOrg((await params).slug);
  const name = org?.name ?? "Blade";
  return { title: { default: name, template: `%s · ${name}` } };
}

export default async function OrgLayout({ params, children }: LayoutProps<"/o/[slug]">) {
  const { profile, org } = await requireMember((await params).slug);
  const [orgs, pending, owed] = await Promise.all([
    getMyOrgs(),
    org.is_owner ? getPendingReceipts(org.id) : [],
    org.is_owner ? getOwed(org.id) : [],
  ]);

  const base = `/o/${org.slug}`;
  const links = org.is_owner
    ? [
        { href: base, label: "Overview" },
        { href: `${base}/receipts`, label: "Review receipts", badge: pending.length },
        { href: `${base}/payouts`, label: "Payouts", badge: owed.length },
        { href: `${base}/members`, label: "Members" },
      ]
    : [
        { href: base, label: "Overview" },
        { href: `${base}/upload`, label: "Upload receipt" },
        { href: `${base}/members`, label: "Members" },
      ];
  if (org.visibility === "public") links.push({ href: `/d/${org.slug}`, label: "Donation page" });

  return (
    <div className="min-h-dvh lg:flex">
      <Sidebar
        org={{ slug: org.slug, name: org.name }}
        orgs={orgs.map(({ slug, name }) => ({ slug, name }))}
        links={links}
        person={{ name: profile.name, role: org.is_owner ? "Owner" : "Member" }}
      />
      <main className="min-w-0 flex-1 px-5 pb-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[960px]">{children}</div>
      </main>
    </div>
  );
}
