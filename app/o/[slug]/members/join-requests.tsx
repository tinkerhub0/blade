"use client";

import { answerJoinRequest } from "@/app/o/actions";
import { FormMessage, useForm } from "@/components/form";
import { card, outlineStrong, primary } from "@/components/ui";

type Person = { id: string; name: string };

export function JoinRequests({ orgId, people }: { orgId: string; people: Person[] }) {
  return (
    <section className={`${card} mt-7 px-5 pt-6 pb-3 sm:px-[26px]`}>
      <h2 className="display text-[25px] leading-9">Asking to join</h2>
      <ul className="mt-2">
        {people.map((person) => (
          <Request key={person.id} orgId={orgId} person={person} />
        ))}
      </ul>
    </section>
  );
}

function Request({ orgId, person }: { orgId: string; person: Person }) {
  const { state, pending, onSubmit } = useForm(answerJoinRequest);
  const button = "h-10 rounded-[10px] px-4 text-[15px]";
  return (
    <li className="border-t border-line py-3 first:border-t-0">
      <form onSubmit={onSubmit} className="flex flex-wrap items-center justify-between gap-3">
        <input type="hidden" name="org" value={orgId} />
        <input type="hidden" name="person" value={person.id} />
        <span className="text-[17px] font-medium break-words">{person.name}</span>
        <span className="flex gap-2">
          <button name="answer" value="yes" disabled={pending} className={`${primary} ${button}`}>
            Let them in
          </button>
          <button name="answer" value="no" disabled={pending} className={`${outlineStrong} ${button}`}>
            Decline
          </button>
        </span>
      </form>
      <FormMessage state={state} className="mt-2" />
    </li>
  );
}
