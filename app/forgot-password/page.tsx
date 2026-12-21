import type { Metadata } from "next";
import Link from "next/link";
import { sendReset } from "@/app/login/actions";
import { PasswordForm, PasswordScreen } from "@/components/password-screen";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <PasswordScreen title="Reset your password" intro="We'll email you a link to pick a new one.">
      <PasswordForm action={sendReset} field="email" button="Email me a reset link" />
      <p className="mt-6 text-center">
        <Link href="/login" className="link text-[17px] font-semibold">
          Back to sign in
        </Link>
      </p>
    </PasswordScreen>
  );
}
