"use client";

import { useState } from "react";
import { giveAdvance } from "@/app/o/actions";
import { FormMessage, useForm, type FormAction } from "@/components/form";
import { card, inputForm, primary } from "@/components/ui";
import { groupDigits, parseRupees, rupees } from "@/lib/money";

export function AdvanceForm({
  orgId,
  people,
  free,
  action = giveAdvance,
}: {
  orgId: string;
  people: { id: string; first: string; label: string }[];
  free: number;
  action?: FormAction;
}) {
  const [personId, setPersonId] = useState(people[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const { state, pending, form } = useForm(action, () => setAmount(""));
  const person = people.find((option) => option.id === personId) ?? people[0];
  const paise = parseRupees(amount) ?? 0;

  return (
    <section className={`${card} px-5 pt-6 pb-[26px] sm:px-[26px]`}>
      <h2 className="display text-[25px] leading-9">Give an advance</h2>
      {!person ? (
        <p className="mt-3 text-[16px] leading-[23px] text-muted">
          Once someone joins, you can send them money before they spend it.
        </p>
      ) : (
        <form {...form} className="mt-[17px]">
          <input type="hidden" name="org" value={orgId} />
          <div className="grid grid-cols-[211fr_191fr] gap-3">
            <div className="min-w-0">
              <label htmlFor="person" className="block text-[16px] font-medium">
                To
              </label>
              <select
                id="person"
                name="person"
                value={person.id}
                onChange={(event) => setPersonId(event.target.value)}
                className={`${inputForm} mt-[5px] h-12 px-3 text-[16px]`}
              >
                {people.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0">
              <label htmlFor="amount" className="block text-[16px] font-medium">
                Amount in ₹
              </label>
              <input
                id="amount"
                name="amount"
                inputMode="decimal"
                autoComplete="off"
                placeholder="1,000"
                value={amount}
                onChange={(event) => setAmount(groupDigits(event.target.value))}
                className={`${inputForm} mt-[5px] h-12 px-[14px] text-[16px] font-medium`}
              />
            </div>
          </div>
          <p className="mt-[18px] text-[16px] leading-[22.5px]">
            {paise > free
              ? `Only ${rupees(free)} is free to spend.`
              : paise > 0
                ? `Free to spend goes from ${rupees(free)} to ${rupees(free - paise)}. `
                : `${rupees(free)} is free to spend. `}
            {paise <= free && `${person.first}’s receipts use this first.`}
          </p>
          <FormMessage state={state} className="mt-3" />
          <button disabled={pending || paise > free} className={`${primary} mt-[18.5px] h-[50px] w-full rounded-[12px] text-[17px] font-bold`}>
            I&rsquo;ve sent it, record advance
          </button>
        </form>
      )}
    </section>
  );
}
