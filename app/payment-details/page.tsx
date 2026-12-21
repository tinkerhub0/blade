import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/login/actions";
import { Logo } from "@/components/logo";
import { getProfile, getUserId } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { safeNext, withNext } from "@/lib/text";
import { DetailsForm } from "./details-form";

export const metadata: Metadata = { title: "Payment details" };

export default async function PaymentDetailsPage({ searchParams }: PageProps<"/payment-details">) {
  const next = safeNext((await searchParams).next);
  const userId = await getUserId();
  if (!userId) redirect(withNext("/login", withNext("/payment-details", next)));

  const supabase = await createClient();
  const [profile, details] = await Promise.all([
    getProfile(),
    supabase.from("payment_details").select("*").eq("user_id", userId).maybeSingle(),
  ]);
  if (details.error) throw details.error;

  return (
    <div className="mx-auto min-h-dvh max-w-[1280px] px-6 py-10 lg:px-[52px] lg:pt-[57px] lg:pb-14">
      <header className="flex items-center justify-between">
        {profile ? (
          <Link href="/dashboard">
            <Logo />
          </Link>
        ) : (
          <Logo />
        )}
        <form action={signOut}>
          <button className="text-[16px] font-medium text-muted hover:text-ink">Sign out</button>
        </form>
      </header>
      <main className="mt-12 grid gap-10 lg:mt-[64.5px] lg:grid-cols-[480px_508px] lg:justify-center lg:gap-[92px]">
        <div>
          <h1 className="figure text-[42px] leading-[1.02] tracking-[-0.037em] sm:text-[56px]">Where should we send your money?</h1>
          <p className="mt-[18.5px] text-[19px] leading-[27px] text-muted">
            When an owner approves your receipt, this is what they use to pay you back.
          </p>
          <p className="mt-[27px] border-t border-outline pt-5 text-[17px] leading-[25px]">
            Members see your name and receipts. Only the owner of an org you&rsquo;re in sees these payment details.
            If you run a public org, donors see your UPI ID when they pay.
          </p>
        </div>
        <DetailsForm next={next} name={profile?.name ?? ""} details={details.data} />
      </main>
    </div>
  );
}
