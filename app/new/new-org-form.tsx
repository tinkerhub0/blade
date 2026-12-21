"use client";

import { useState } from "react";
import { OrgTile } from "@/components/avatar";
import { Bar } from "@/components/bar";
import { FormMessage, useForm } from "@/components/form";
import { boxedMoney, MoneyInput } from "@/components/money-input";
import { inputTall, label, primary } from "@/components/ui";
import { parseRupees, rupees } from "@/lib/money";
import { createOrg } from "./actions";

const choices = [
  { value: "invite", title: "Invite only", detail: "Hidden. People join with a link you send them." },
  { value: "public", title: "Public", detail: "Anyone can see transactions, donate or ask to join." },
] as const;

export function NewOrgForm() {
  const { state, pending, onSubmit } = useForm(createOrg);
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [visibility, setVisibility] = useState<"invite" | "public">("public");
  const amount = parseRupees(budget) ?? 0;
  const shownName = name.trim() || "Your org";

  return (
    <div className="mt-8 grid items-start gap-10 lg:mt-[27.5px] lg:grid-cols-2 lg:gap-[50px]">
      <form onSubmit={onSubmit}>
        <label htmlFor="name" className={label}>
          Name
        </label>
        <input
          id="name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          autoFocus
          autoComplete="off"
          placeholder="Monsoon Hack"
          className={`${inputTall} mt-[6px] h-[54px]`}
        />

        <label htmlFor="budget" className={`${label} mt-[26px]`}>
          Starting budget
        </label>
        <div className="mt-[6px]">
          <MoneyInput id="budget" name="budget" value={budget} onChange={setBudget} look={`${boxedMoney} h-[84px] text-[50px]`} />
        </div>
        <p className="mt-[6px] text-[15px] leading-6 text-muted">You can raise it later, and donations add to it.</p>

        <fieldset className="mt-[25px]">
          <legend className={label}>Who can join</legend>
          <div className="mt-[8px] space-y-[11px]">
            {choices.map((choice) => {
              const picked = visibility === choice.value;
              return (
                <label
                  key={choice.value}
                  className={`flex gap-[14px] rounded-[14px] py-[13.5px] ${
                    picked ? "border-2 border-crimson bg-white px-4" : "border border-outline px-[17px] py-[14.5px]"
                  }`}
                >
                  <input
                    type="radio"
                    name="visibility"
                    value={choice.value}
                    checked={picked}
                    onChange={() => setVisibility(choice.value)}
                    className="mt-[2px] size-[22px] shrink-0 accent-crimson"
                  />
                  <span>
                    <span className="block text-[17px] leading-[25px] font-semibold">{choice.title}</span>
                    <span className="block text-[17px] leading-[25px]">{choice.detail}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <FormMessage state={state} className="mt-4" />
        <button disabled={pending} className={`${primary} mt-[26px] h-14 w-full rounded-[14px] text-[18px] font-bold`}>
          {amount ? `Create with ${rupees(amount)}` : "Create"}
        </button>
      </form>

      <aside aria-label="Preview" className="rounded-[24px] bg-ink px-6 py-8 text-white sm:px-[38px] sm:pt-[38px] sm:pb-[37px]">
        <div className="flex items-center gap-[15px]">
          <OrgTile name={shownName} className="size-[52px] rounded-[14px] bg-crimson text-[20px]" />
          <div className="min-w-0">
            <p className="truncate text-[21px] leading-7 font-semibold">{shownName}</p>
            <p className="text-[17px] leading-7 text-lilac">{visibility === "public" ? "Public org" : "Invite-only org"}</p>
          </div>
        </div>
        <p className="figure mt-[32.5px] text-[56px] break-words sm:text-[76px]">{rupees(amount)}</p>
        <p className="mt-[6px] text-[17px] leading-6 text-lilac">all free to spend</p>
        <div className="mt-8">
          <Bar size="preview" label={`${rupees(amount)}, all free to spend`} segments={[{ value: 1, className: "bg-pink" }]} />
        </div>
        <div className="mt-8 border-t border-white/15 pt-[22.5px] text-[17px]">
          <p className="font-semibold">As the owner, you</p>
          <ul className="mt-[10px] space-y-[9px] text-lilac-bright">
            <li>Approve or send back each receipt</li>
            <li>Pay people back from your own account</li>
            <li>Can send advances before anyone spends</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
