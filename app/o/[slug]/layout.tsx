import type { Metadata } from "next";
import { Sidebar } from "@/components/sidebar";
import { getMyOrgs, getOwed, getPendingReceipts, requireMember, getOrg } from "@/lib/data";
import { orgLinks } from "@/lib/tasks";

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

  return (
    <div className="min-h-dvh lg:flex">
      <Sidebar
        org={{ slug: org.slug, name: org.name }}
        orgs={orgs.map(({ slug, name }) => ({ slug, name }))}
        links={orgLinks(org, `/o/${org.slug}`, `/d/${org.slug}`, pending.length, owed.length)}
        person={{ name: profile.name, role: org.is_owner ? "Owner" : "Member" }}
      />
      <main className="min-w-0 flex-1 px-5 pb-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-[960px]">{children}</div>
      </main>
    </div>
  );
}
