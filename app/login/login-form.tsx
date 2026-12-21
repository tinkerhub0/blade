"use client";

import Link from "next/link";
import { FormMessage, useForm } from "@/components/form";
import { inputTall, label, outline, primary, wide } from "@/components/ui";
import { enter } from "./actions";

export function LoginForm({ next, problem }: { next: string; problem: boolean }) {
  const { state, pending, onSubmit } = useForm(enter);
  const message =
    problem && !state.error && !state.notice
      ? { error: "That link is old or already used. Try signing in, or press “Forgot it?” for a new one." }
      : state;

  return (
    <form onSubmit={onSubmit} className="mt-8">
      <input type="hidden" name="next" value={next} />
      <label htmlFor="email" className={label}>
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        placeholder="you@example.com"
        className={`${inputTall} mt-[6px] h-[54px]`}
      />
      <div className="mt-4 flex items-baseline justify-between">
        <label htmlFor="password" className={label}>
          Password
        </label>
        <Link href="/forgot-password" className="link text-[15px] font-medium">
          Forgot it?
        </Link>
      </div>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        placeholder="At least 8 characters"
        className={`${inputTall} mt-[6px] h-[54px]`}
      />
      <FormMessage state={message} className="mt-3" />
      <button name="intent" value="signin" disabled={pending} className={`${primary} ${wide} mt-[13.5px] font-bold`}>
        Sign in
      </button>
      <button name="intent" value="create" disabled={pending} className={`${outline} ${wide} mt-[14px]`}>
        Create an account
      </button>
    </form>
  );
}
