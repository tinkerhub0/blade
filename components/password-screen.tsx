import { Logo } from "./logo";

export { PasswordForm } from "./password-form";

export function PasswordScreen({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto min-h-dvh max-w-[508px] px-6 py-10 lg:py-[52px]">
      <Logo />
      <h1 className="display mt-20 text-[36px] leading-[1.05] sm:text-[44px]">{title}</h1>
      <p className="mt-4 text-[19px] leading-7 text-muted">{intro}</p>
      {children}
    </main>
  );
}
