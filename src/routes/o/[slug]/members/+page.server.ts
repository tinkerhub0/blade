import { getMembers, requireMember } from "#lib/server/data.ts";
import { answerJoinRequest, giveAdvance, setVisibility } from "#lib/server/org-actions.ts";
import { firstName } from "#lib/text.ts";
import type { Member, Org } from "#lib/types.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, params }) => {
  const { org, profile } = await requireMember(locals, params.slug);
  const members = await getMembers(locals, org.id);
  return {
    title: `Members · ${org.name}`,
    org,
    userId: profile.id,
    members,
    owner: org.is_owner ? await ownerTools(locals, org, members) : null,
  };
};

async function ownerTools(locals: App.Locals, org: Org, members: Member[]) {
  const [invite, requests] = await Promise.all([
    locals.supabase.from("org_invites").select("token").eq("org_id", org.id).single(),
    locals.supabase.from("join_requests").select("user_id, profiles(name)").eq("org_id", org.id).order("created_at"),
  ]);
  if (invite.error) throw invite.error;
  if (requests.error) throw requests.error;

  const others = members.filter((member) => !member.is_owner);
  const firsts = others.map((member) => firstName(member.name));
  return {
    invitePath: `/join/${invite.data.token}`,
    asking: requests.data.map((request) => ({ id: request.user_id, name: request.profiles.name })),
    people: others.map((member, index) => ({
      id: member.user_id,
      first: firsts[index],
      // First names alone, unless two people share one.
      label: firsts.filter((first) => first === firsts[index]).length > 1 ? member.name : firsts[index],
    })),
  };
}

export const actions: Actions = { advance: giveAdvance, visibility: setVisibility, join: answerJoinRequest };
