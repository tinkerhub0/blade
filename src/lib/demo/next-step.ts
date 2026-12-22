import type { State } from "./data.ts";

export type Viewer = "anjali" | "dev" | "visitor";

export type Step = {
  /** Missing once everything's been tried. */
  number?: number;
  text: string;
  /** Where to do it. Missing when you're already there. */
  go?: { label: string; as: Viewer; href: string };
};

export const TOTAL = 5;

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
