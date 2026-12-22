import { getMyOrgs, getOwed, getPendingReceipts, requireMember } from "#lib/server/data.ts";
import { orgLinks } from "#lib/tasks.ts";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async ({ locals, params }) => {
  const { profile, org } = await requireMember(locals, params.slug);
  const [orgs, pending, owed] = await Promise.all([
    getMyOrgs(locals),
    org.is_owner ? getPendingReceipts(locals, org.id) : [],
    org.is_owner ? getOwed(locals, org.id) : [],
  ]);

  return {
    title: `${org.name} · Blade`,
    sidebar: {
      org: { slug: org.slug, name: org.name },
      orgs: orgs.map(({ slug, name }) => ({ slug, name })),
      links: orgLinks(org, `/o/${org.slug}`, `/d/${org.slug}`, pending.length, owed.length),
      person: { name: profile.name, role: org.is_owner ? "Owner" : "Member" },
    },
  };
};
