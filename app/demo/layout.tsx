import type { Metadata } from "next";
import { connection } from "next/server";
import { DemoFrame } from "./demo";

export const metadata: Metadata = {
  title: "Demo",
  description: "Try Blade with made-up people and money. No account needed.",
};

/** Dates in the demo count back from now, so they're worked out per visit and shared with the browser. */
async function visitTime() {
  await connection();
  return Date.now();
}

export default async function DemoLayout({ children }: LayoutProps<"/demo">) {
  return <DemoFrame now={await visitTime()}>{children}</DemoFrame>;
}
