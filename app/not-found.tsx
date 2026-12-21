import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { compact, primary } from "@/components/ui";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main className="mx-auto min-h-dvh max-w-[508px] px-6 py-10 lg:py-[52px]">
      <Logo />
      <h1 className="display mt-20 text-[36px] leading-[1.05] sm:text-[44px]">There&rsquo;s nothing here</h1>
      <p className="mt-4 text-[18px] leading-7 text-muted">
        The link may be wrong, or it&rsquo;s an invite-only org you&rsquo;re not in.
      </p>
      <Link href="/dashboard" className={`${primary} ${compact} mt-6`}>
        Go to dashboard
      </Link>
    </main>
  );
}
