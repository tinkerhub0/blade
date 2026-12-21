import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { ReceiptArt } from "@/components/receipt-art";
import { getUserId } from "@/lib/session";
import { safeNext } from "@/lib/text";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = safeNext(params.next);
  if (await getUserId()) redirect(next);

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,620fr)_minmax(0,660fr)]">
      <main className="flex flex-col px-6 py-10 lg:px-[51.5px] lg:pt-[56.5px] lg:pb-[53px]">
        <Logo />
        <div className="my-auto max-w-[440px] py-10">
          <h1 className="figure text-[44px] leading-[0.983] tracking-[-0.044em] sm:text-[60px]">
            One budget.
            <br />
            Every receipt
            <br />
            in the open.
          </h1>
          <p className="mt-6 text-[19px] leading-7 text-muted">
            Set a budget for your event, let people upload what they spent, and pay them back.
          </p>
          <LoginForm next={next} problem={params.problem === "link"} />
        </div>
        <p className="text-[15px] text-muted">New here? Pick a password and create your account.</p>
      </main>
      <div className="hidden items-center justify-center overflow-hidden bg-crimson lg:flex">
        <ReceiptArt />
      </div>
    </div>
  );
}
