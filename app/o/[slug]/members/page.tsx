import type { Metadata } from "next";
import { MembersTable } from "@/components/members-table";
import { getMembers, requireMember, type Member } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { firstName } from "@/lib/text";
import { AdvanceForm } from "./advance-form";
import { JoinRequests } from "./join-requests";
import { WhoCanJoin } from "./who-can-join";

export const metadata: Metadata = { title: "Members" };

export default async function MembersPage({ params }: PageProps<"/o/[slug]/members">) {
  const { org, profile } = await requireMember((await params).slug);
  const members = await getMembers(org.id);

  return (
    <>
      <h1 className="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Members</h1>
      <p className="mt-2 text-[17px] leading-6 text-muted">
        {org.is_owner
          ? "Money you send someone ahead of time sits next to their name until their receipts use it up."
          : "Money sent ahead of time sits next to someone’s name until their receipts use it up."}
      </p>

      <MembersTable members={members} userId={profile.id} isOwner={org.is_owner} base={`/o/${org.slug}`} />

      {org.is_owner && <OwnerTools orgId={org.id} visibility={org.visibility} free={org.free} members={members} />}
    </>
  );
}

async function OwnerTools({
  orgId,
  visibility,
  free,
  members,
}: {
  orgId: string;
  visibility: "public" | "invite";
  free: number;
  members: Member[];
}) {
  const supabase = await createClient();
  const [invite, requests] = await Promise.all([
    supabase.from("org_invites").select("token").eq("org_id", orgId).single(),
    supabase.from("join_requests").select("user_id, profiles(name)").eq("org_id", orgId).order("created_at"),
  ]);
  if (invite.error) throw invite.error;
  if (requests.error) throw requests.error;

  const others = members.filter((member) => !member.is_owner);
  const firsts = others.map((member) => firstName(member.name));
  const people = others.map((member, index) => ({
    id: member.user_id,
    first: firsts[index],
    // First names alone, unless two people share one.
    label: firsts.filter((first) => first === firsts[index]).length > 1 ? member.name : firsts[index],
  }));

  return (
    <>
      {requests.data.length > 0 && (
        <JoinRequests
          orgId={orgId}
          people={requests.data.map((request) => ({ id: request.user_id, name: request.profiles.name }))}
        />
      )}
      <div className="mt-[27.5px] grid items-start gap-6 lg:grid-cols-2">
        <AdvanceForm orgId={orgId} people={people} free={free} />
        <WhoCanJoin orgId={orgId} visibility={visibility} invitePath={`/join/${invite.data.token}`} />
      </div>
    </>
  );
}
