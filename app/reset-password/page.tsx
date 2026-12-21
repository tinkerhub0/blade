import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { setPassword } from "@/app/login/actions";
import { PasswordForm, PasswordScreen } from "@/components/password-screen";
import { getUserId } from "@/lib/session";

export const metadata: Metadata = { title: "Pick a new password" };

export default async function ResetPasswordPage() {
  if (!(await getUserId())) redirect("/login?problem=link");
  return (
    <PasswordScreen title="Pick a new password" intro="You're signed in. Set a password for next time.">
      <PasswordForm action={setPassword} field="password" button="Save and go to dashboard" />
    </PasswordScreen>
  );
}
