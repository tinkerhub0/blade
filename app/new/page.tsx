import type { Metadata } from "next";
import Link from "next/link";
import { requireProfile } from "@/lib/session";
import { NewOrgForm } from "./new-org-form";

export const metadata: Metadata = { title: "Create an org or event" };

export default async function NewOrgPage() {
  await requireProfile("/new");
  return (
    <main className="mx-auto min-h-dvh max-w-[1120px] px-5 pt-6 pb-16 sm:px-8 lg:px-0 lg:pt-[33px]">
      <Link href="/dashboard" className="-ml-1 inline-flex items-center gap-[10px] py-1 text-[17px] font-medium">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
          <path d="M12 4l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Dashboard
      </Link>
      <h1 className="figure mt-8 text-[42px] leading-none tracking-[-0.034em] sm:text-[54px] lg:mt-[33.5px]">Create an org or event</h1>
      <NewOrgForm />
    </main>
  );
}
