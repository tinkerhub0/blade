"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, use, useState } from "react";
import type { DonationState } from "@/app/d/[slug]/actions";
import { Avatar, OrgTile } from "@/components/avatar";
import type { FormAction, FormState } from "@/components/form";
import { Logo } from "@/components/logo";
import { Segmented } from "@/components/segmented";
import { SideNav } from "@/components/side-nav";
import type { Org } from "@/lib/data";
import { parseRupees } from "@/lib/money";
import { orgLinks } from "@/lib/tasks";
import { count } from "@/lib/text";
import * as data from "./data";
import { nextStep, NextStep } from "./next-step";

export const BASE = "/demo";
export const DONATE = `${BASE}/donate`;
export type Viewer = "anjali" | "dev" | "visitor";

type Demo = {
  state: data.State;
  org: Org;
  /** The member whose screen this is, or null for someone outside the org. */
  me: string | null;
  review: FormAction;
  pay: FormAction;
  advance: FormAction;
  raise: FormAction;
  answer: FormAction;
  donate: (state: DonationState, form: FormData) => Promise<DonationState>;
  /** Returns what's wrong, or opens the receipt that was sent. */
  send: (sending: data.Sending) => string | undefined;
};

const Context = createContext<Demo | null>(null);
export const useDemo = () => use(Context)!;

/** Some screens only make sense for one person, so opening them, or pressing back to them, shows that person. */
function whoSees(path: string, picked: Viewer): Viewer {
  if (path === DONATE) return picked;
  if ([`${BASE}/receipts`, `${BASE}/payouts`].includes(path) || picked === "visitor") return "anjali";
  return picked;
}

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export function DemoFrame({ now, children }: { now: number; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [state, setState] = useState(() => data.start(now));
  const [picked, setPicked] = useState<Viewer>(
    path === DONATE ? "visitor" : path === `${BASE}/upload` ? "dev" : "anjali",
  );
  /** Goes up when the demo starts over, so half-filled forms are cleared too. */
  const [round, setRound] = useState(0);

  const viewer = whoSees(path, picked);
  const me = viewer === "visitor" ? null : viewer;
  const org = data.readOrg(state, me);

  function change(next: data.State | string): FormState {
    if (typeof next === "string") return { error: next };
    setState(next);
    return data.saved();
  }

  function become(next: Viewer, href?: string) {
    setPicked(next);
    const fits = path !== DONATE && whoSees(path, next) === next;
    if (href) router.push(href);
    else if (next === "visitor") router.push(DONATE);
    else if (!fits) router.push(BASE);
  }

  function startOver() {
    setState(data.start(Date.now()));
    setPicked("anjali");
    setRound(round + 1);
    router.push(BASE);
  }

  const demo: Demo = {
    state,
    org,
    me,
    async review(_, form) {
      const id = text(form, "receipt");
      const result = change(
        form.get("decision") === "send_back"
          ? data.sendBack(state, id, text(form, "note"))
          : data.approve(state, id),
      );
      if (!result.error) router.push(`${BASE}/receipts`);
      return result;
    },
    async pay(_, form) {
      return change(data.markPaid(state, form.getAll("receipt").map(String), text(form, "reference")));
    },
    async advance(_, form) {
      return change(data.giveAdvance(state, text(form, "person"), parseRupees(form.get("amount"))));
    },
    async raise(_, form) {
      return change(data.raiseBudget(state, parseRupees(form.get("amount"))));
    },
    async answer(_, form) {
      return change(data.answerDonation(state, text(form, "donation"), form.get("answer") === "yes"));
    },
    async donate(_, form) {
      const amount = parseRupees(form.get("amount"));
      if (!amount) return { error: "Enter an amount above ₹0." };
      const { state: next, reference } = data.donate(state, amount, text(form, "name"), text(form, "message"));
      return { ...change(next), pay: { amount, owner: org.owner_name, reference, upiId: "", link: "", qr: "" } };
    },
    send(sending) {
      const sent = data.sendReceipt(state, me!, sending);
      if (typeof sent === "string") return sent;
      setState(sent.state);
      router.push(`${BASE}/receipts/${sent.id}`);
    },
  };

  const step = nextStep(state, path, viewer);
  return (
    <Context value={demo}>
      <header className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3 bg-ink sm:gap-x-6 px-5 py-3 text-white sm:px-8 lg:pl-6">
        <p className="text-[15px]">
          <strong className="font-semibold">Demo.</strong> Nothing here is real or saved.
        </p>
        <div className="flex items-center gap-3 max-lg:order-last max-lg:w-full">
          <span aria-hidden className="shrink-0 text-[15px] text-lilac max-sm:hidden">
            See it as
          </span>
          <Segmented
            small
            className="flex-1 text-ink lg:w-[400px]"
            label="See it as"
            value={viewer}
            onChange={(next) => become(next)}
            options={[
              { value: "anjali", label: "Anjali, owner" },
              { value: "dev", label: "Dev, member" },
              { value: "visitor", label: "Visitor" },
            ]}
          />
        </div>
        <p className="flex gap-5 text-[15px] font-medium [&>*]:underline [&>*]:underline-offset-4 [&>*:focus-visible]:outline-white">
          <button type="button" onClick={startOver}>
            Start over
          </button>
          <Link href="/login" className="max-sm:hidden">
            Create an account
          </Link>
        </p>
      </header>

      {/* The room at the bottom of each page is for the next step, which floats over it. */}
      <div key={round}>
        {path === DONATE ? (
          <div className="pb-24">{children}</div>
        ) : (
          <div className="lg:flex">
            <aside className="px-5 pt-5 sm:px-8 lg:sticky lg:top-0 lg:h-dvh lg:w-[233.5px] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-line lg:px-4 lg:pt-[33px] lg:pb-6">
              <div className="flex items-center justify-between">
                <span className="lg:ml-2">
                  <Logo look="sidebar" />
                </span>
                <span className="lg:hidden">
                  <Avatar name={data.names[me!]} size={36} />
                </span>
              </div>
              <div className="mt-5 flex h-[60.5px] items-center gap-[10px] rounded-[14px] border border-line bg-white px-[10px] lg:mt-[29.5px]">
                <OrgTile name={org.name} className="size-9 rounded-[10px] bg-ink text-[15px]" />
                <span className="min-w-0">
                  <span className="block truncate text-[15px] leading-5 font-semibold">{org.name}</span>
                  <span className="block text-[13px] leading-[19px] text-muted">{count(org.members, "member")}</span>
                </span>
              </div>
              <SideNav
                label={org.name}
                links={orgLinks(org, BASE, DONATE, data.pendingReceipts(state).length, data.owed(state).length)}
              />
              <div className="mt-6 hidden items-center gap-[10px] border-t border-line px-2 pt-4 lg:flex">
                <Avatar name={data.names[me!]} size={36} />
                <span className="min-w-0">
                  <span className="block truncate text-[15px] leading-5 font-semibold">{data.names[me!]}</span>
                  <span className="block text-[13px] leading-[19px] text-muted">
                    {org.is_owner ? "Owner" : "Member"}
                  </span>
                </span>
              </div>
            </aside>
            <main className="min-w-0 flex-1 px-5 pb-36 sm:px-8 lg:px-10">
              <div className="mx-auto max-w-[960px]">{children}</div>
            </main>
          </div>
        )}
      </div>

      <NextStep key={`steps ${round}`} step={step} onGo={() => step.go && become(step.go.as, step.go.href)} />
    </Context>
  );
}
