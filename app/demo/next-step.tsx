"use client";

import Link from "next/link";
import { useState } from "react";
import { compact, primary } from "@/components/ui";
import type { State } from "./data";
import type { Viewer } from "./demo";

type Step = {
  /** Missing once everything's been tried. */
  number?: number;
  text: string;
  /** Where to do it. Missing when you're already there. */
  go?: { label: string; as: Viewer; href: string };
};

const TOTAL = 5;

/** The first thing nobody has tried yet, and how to get to it from here. */
export function nextStep(state: State, path: string, viewer: Viewer): Step {
  const todo = (task: State["done"][number]) => !state.done.includes(task);

  if (todo("send")) {
    if (path === "/demo/upload") return { number: 1, text: "Pick a receipt, then send it for approval." };
    return {
      number: 1,
      text: "Dev bought something for the event. Send in the receipt.",
      go: { label: "Be Dev", as: "dev", href: "/demo/upload" },
    };
  }
  if (todo("review")) {
    if (path.startsWith("/demo/receipts") && viewer === "anjali") {
      return { number: 2, text: "Check the total on the receipt, then approve it or send it back." };
    }
    const sent = state.receipts.findLast((receipt) => receipt.status === "pending");
    return {
      number: 2,
      text: "Receipts wait for Anjali, who runs the event.",
      go: { label: "Be Anjali", as: "anjali", href: sent ? `/demo/receipts/${sent.id}` : "/demo/receipts" },
    };
  }
  if (todo("pay")) {
    if (path === "/demo/payouts") {
      return { number: 3, text: "Anjali pays from any UPI or bank app, then marks it paid here." };
    }
    return {
      number: 3,
      text: "Approved receipts come off the budget. Next, pay people back.",
      go: { label: "Go to payouts", as: "anjali", href: "/demo/payouts" },
    };
  }
  if (todo("donate")) {
    if (path === "/demo/donate") return { number: 4, text: "Pick an amount and donate. Nothing is charged." };
    return {
      number: 4,
      text: "This budget is public, so anyone with the link can chip in.",
      go: { label: "Be a visitor", as: "visitor", href: "/demo/donate" },
    };
  }
  if (todo("confirm")) {
    if (path === "/demo" && viewer === "anjali") {
      return { number: 5, text: "Find the donation and press “It arrived”. The budget goes up." };
    }
    return {
      number: 5,
      text: "A donation counts once Anjali sees the money arrive.",
      go: { label: "Be Anjali", as: "anjali", href: "/demo" },
    };
  }
  return { text: "That’s how Blade works. Yours starts with a budget and an invite link." };
}

export function NextStep({ step, onGo }: { step: Step; onGo: () => void }) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  const button = `${primary} ${compact} shrink-0 whitespace-nowrap max-sm:px-4`;
  return (
    <section
      aria-label="What to try next"
      className="fixed inset-x-3 bottom-3 z-20 mx-auto flex max-w-[640px] items-center gap-3 rounded-[18px] border border-white/15 bg-ink py-4 pr-3 pl-5 text-white shadow-[0_12px_32px_rgb(29_27_46/0.3)] sm:bottom-5"
    >
      <div aria-live="polite" className="min-w-0 flex-1">
        {step.number && (
          <p className="text-[14px] leading-5 text-lilac">
            Step {step.number} of {TOTAL}
          </p>
        )}
        <p className="text-[16px] leading-[22px] font-medium">{step.text}</p>
      </div>
      {step.go && (
        <button type="button" onClick={onGo} className={button}>
          {step.go.label}
        </button>
      )}
      {!step.number && (
        <Link href="/login" className={button}>
          Create an account
        </Link>
      )}
      <button
        type="button"
        aria-label="Hide these steps"
        onClick={() => setHidden(true)}
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-lilac hover:text-white focus-visible:outline-white"
      >
        <svg width="14" height="14" viewBox="0 0 20 20" aria-hidden>
          <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </button>
    </section>
  );
}
