"use client";

import { AdvanceForm } from "@/app/o/[slug]/members/advance-form";
import { MembersTable } from "@/components/members-table";
import { firstName } from "@/lib/text";
import { readMembers } from "../data";
import { BASE, useDemo } from "../demo";

export default function DemoMembersPage() {
  const { state, org, me, advance } = useDemo();
  const members = readMembers(state);
  return (
    <>
      <h1 className="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Members</h1>
      <p className="mt-2 text-[17px] leading-6 text-muted">
        {org.is_owner
          ? "Money you send someone ahead of time sits next to their name until their receipts use it up."
          : "Money sent ahead of time sits next to someone’s name until their receipts use it up."}
      </p>
      <MembersTable members={members} userId={me!} isOwner={org.is_owner} base={BASE} />
      {org.is_owner && (
        <div className="mt-[27.5px] grid items-start gap-6 lg:grid-cols-2">
          <AdvanceForm
            orgId=""
            people={members
              .filter((member) => !member.is_owner)
              .map(({ user_id, name }) => ({ id: user_id, first: firstName(name), label: firstName(name) }))}
            free={org.free}
            action={advance}
          />
        </div>
      )}
    </>
  );
}
