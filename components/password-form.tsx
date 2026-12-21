"use client";

import { FormMessage, useForm, type FormAction } from "./form";
import { inputTall, label, primary, wide } from "./ui";

export function PasswordForm({
  action,
  field,
  button,
}: {
  action: FormAction;
  field: "email" | "password";
  button: string;
}) {
  const { state, pending, onSubmit } = useForm(action);
  const isEmail = field === "email";
  return (
    <form onSubmit={onSubmit} className="mt-8">
      <label htmlFor={field} className={label}>
        {isEmail ? "Email" : "New password"}
      </label>
      <input
        id={field}
        name={field}
        type={field}
        required
        minLength={isEmail ? undefined : 8}
        autoComplete={isEmail ? "email" : "new-password"}
        placeholder={isEmail ? "you@example.com" : "At least 8 characters"}
        className={`${inputTall} mt-[6px] h-[54px]`}
      />
      <FormMessage state={state} className="mt-3" />
      <button disabled={pending} className={`${primary} ${wide} mt-[14px] font-bold`}>
        {button}
      </button>
    </form>
  );
}
