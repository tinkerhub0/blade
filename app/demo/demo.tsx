"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, use, useEffect, useRef, useState, useTransition } from "react";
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
  /** True while the next page loads, which can take seconds on a slow phone. It fades the page. */
  const [moving, startMoving] = useTransition();
  /**
   * Where that page is. It's set the moment someone presses, so a second press can't slip in
   * before React has caught up, and switching person while it loads isn't undone when it arrives.
   */
  const heading = useRef<string | null>(null);
  useEffect(() => {
    heading.current = null;
  }, [path]);
  /** When the last receipt was decided. The next one shows at once, so a double press would decide it too. */
  const decided = useRef(0);

  const viewer = whoSees(path, picked);
  const me = viewer === "visitor" ? null : viewer;
  const org = data.readOrg(state, me);

  function change(next: data.State | string): FormState {
    if (typeof next === "string") return { error: next };
    setState(next);
    return data.saved();
  }

  /** A newer page replaces one still loading, so the last place asked for is where you end up. */
  function go(href: string) {
    // The page already shown has the new state; loading it again would only make people wait.
    if (href === path) return;
    const to = href.split("?")[0];
    if (to !== path) heading.current = to;
    startMoving(() => router.push(href));
  }

  function become(next: Viewer, href?: string) {
    setPicked(next);
    const where = heading.current ?? path;
    const fits = where !== DONATE && whoSees(where, next) === next;
    if (href) go(href);
    else if (next === "visitor") go(DONATE);
    else if (!fits) go(BASE);
  }

  function startOver() {
    setState(data.restart());
    setPicked("anjali");
    setRound(round + 1);
    go(BASE);
  }

  const demo: Demo = {
    state,
    org,
    me,
    async review(prev, form) {
      // Presses while the queue loads, or a double press, would decide the next receipt as well.
      const at = data.clock();
      if (heading.current || at - decided.current < 500) return prev;
      const id = text(form, "receipt");
      const result = change(
        form.get("decision") === "send_back"
          ? data.sendBack(state, id, text(form, "note"))
          : data.approve(state, id),
      );
      if (result.error) return result;
      decided.current = at;
      go(`${BASE}/receipts`);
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
      // Pressing send again while the receipt opens would send it twice.
      if (heading.current) return;
      const sent = data.sendReceipt(state, me!, sending);
      if (typeof sent === "string") return sent;
      setState(sent.state);
      go(`${BASE}/receipts/${sent.id}`);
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
      {/* Fades only if the next page takes more than a moment, so fast connections see nothing. */}
      <div
        key={round}
        aria-busy={moving}
        className={moving ? "cursor-progress opacity-60 transition-opacity delay-150 duration-200" : undefined}
      >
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
