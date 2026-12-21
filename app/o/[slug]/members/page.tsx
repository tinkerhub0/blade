import type { Metadata } from "next";
import Link from "next/link";
import { getMembers, requireMember, type Member } from "@/lib/data";
import { rupees } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import { firstName } from "@/lib/text";
import { AdvanceForm } from "./advance-form";
import { JoinRequests } from "./join-requests";
import { WhoCanJoin } from "./who-can-join";

export const metadata: Metadata = { title: "Members" };

export default async function MembersPage({ params }: PageProps<"/o/[slug]/members">) {
  const { org, profile } = await requireMember((await params).slug);
  const members = await getMembers(org.id);
  const total = (key: "given" | "used" | "holding" | "owed") => members.reduce((sum, member) => sum + member[key], 0);

  const number = "text-right tabular-nums sm:px-[18px]";
  return (
    <>
      <h1 className="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Members</h1>
      <p className="mt-2 text-[17px] leading-6 text-muted">
        {org.is_owner
          ? "Money you send someone ahead of time sits next to their name until their receipts use it up."
          : "Money sent ahead of time sits next to someone’s name until their receipts use it up."}
      </p>

      <div className="mt-[30.5px] overflow-hidden rounded-[20px] border border-line bg-white">
        <table className="block w-full text-left text-[16px] sm:table sm:table-fixed">
          <colgroup className="hidden sm:table-column-group">
            <col />
            <col className="w-[17%]" />
            <col className="w-[16%]" />
            <col className="w-[17%]" />
            <col className="w-[16%]" />
          </colgroup>
          <thead className="hidden sm:table-header-group">
            <tr className="h-[43px] text-[14.5px] text-muted [&>th]:px-[18px] [&>th]:font-medium [&>th:not(:first-child)]:text-right">
              <th>Person</th>
              <th>Advance given</th>
              <th>Used</th>
              <th>Still holding</th>
              <th>Owed to them</th>
            </tr>
          </thead>
          <tbody className="block sm:table-row-group">
            {members.map((member) => (
              <tr
                key={member.user_id}
                className="block border-t border-[#e8e8ee] px-4 py-3 first:border-t-0 sm:table-row sm:h-[72.6px] sm:border-0 [&>td]:sm:border-t [&>td]:sm:border-[#e8e8ee]"
              >
                <td className="block sm:table-cell sm:px-[18px]">
                  <span className="block font-semibold sm:truncate sm:leading-[22px]">{member.name}</span>
                  <span className="block text-[14.5px] leading-5 text-muted">
                    {describe(member, member.user_id === profile.id)}
                  </span>
                </td>
                <Cell label="Advance given" className={number}>
                  {member.given > 0 && rupees(member.given)}
                </Cell>
                <Cell label="Used" className={number}>
                  {member.given > 0 && rupees(member.used)}
                </Cell>
                <Cell label="Still holding" className={number}>
                  {member.holding > 0 ? (
                    <span className="inline-flex h-[30px] items-center rounded-full bg-blush px-[11px] font-semibold text-wine sm:-mr-0">
                      {rupees(member.holding)}
                    </span>
                  ) : (
                    member.given > 0 && rupees(0)
                  )}
                </Cell>
                <Cell label="Owed to them" className={number}>
                  {member.owed > 0 &&
                    (org.is_owner ? (
                      <Link href={`/o/${org.slug}/payouts`} className="link font-semibold">
                        {rupees(member.owed)}
                      </Link>
                    ) : (
                      <span className="font-semibold">{rupees(member.owed)}</span>
                    ))}
                </Cell>
              </tr>
            ))}
          </tbody>
          <tfoot className="hidden sm:table-footer-group">
            <tr className="h-[53px] bg-paper font-semibold [&>td]:border-t [&>td]:border-[#e8e8ee]">
              <td className="px-[18px]">Total</td>
              <td className={number}>{rupees(total("given"))}</td>
              <td className={number}>{rupees(total("used"))}</td>
              <td className={number}>{rupees(total("holding"))}</td>
              <td className={number}>{rupees(total("owed"))}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {org.is_owner && <OwnerTools orgId={org.id} visibility={org.visibility} free={org.free} members={members} />}
    </>
  );
}

function Cell({ label, className, children }: { label: string; className: string; children: React.ReactNode }) {
  const empty = !children;
  return (
    <td
      className={`${className} sm:table-cell ${
        empty ? "hidden text-muted" : "flex items-center justify-between py-[2px] sm:py-0"
      }`}
    >
      {!empty && <span className="text-[14.5px] text-muted sm:hidden">{label}</span>}
      {empty ? "–" : children}
    </td>
  );
}

function describe(member: Member, you: boolean) {
  const { approved, in_review } = member;
  const receipts =
    approved && in_review
      ? `${approved} approved, ${in_review} in review`
      : approved
        ? `${approved} ${approved === 1 ? "receipt" : "receipts"} approved`
        : in_review
          ? `${in_review} ${in_review === 1 ? "receipt" : "receipts"} in review`
          : "No receipts yet";
  if (member.is_owner) return you ? "Owner, you" : "Owner";
  return you ? `You · ${receipts}` : receipts;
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
