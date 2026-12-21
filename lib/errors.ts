import type { PostgrestError } from "@supabase/supabase-js";

/** The database raises its own errors in plain words. Anything else is ours to explain. */
export function explain(error: PostgrestError): string {
  const ours =
    error.code === "P0001" ||
    error.code === "P0002" ||
    (error.code === "42501" && !/^(permission denied|new row violates)/.test(error.message));
  if (ours) return error.message;
  console.error("Database error", error);
  return error.code?.startsWith("23")
    ? "Something in the form isn't right. Check it and try again."
    : "Something went wrong on our side. Try again.";
}
