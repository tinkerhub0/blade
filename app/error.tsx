"use client";

import { compact, primary } from "@/components/ui";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="mx-auto min-h-dvh max-w-[508px] px-6 py-28">
      <h1 className="display text-[36px] leading-[1.05] sm:text-[44px]">This page didn&rsquo;t load</h1>
      <p className="mt-4 text-[18px] leading-7 text-muted">
        Something went wrong on our side. Try again in a moment.
      </p>
      <button onClick={() => retry()} className={`${primary} ${compact} mt-6`}>
        Try again
      </button>
    </main>
  );
}
