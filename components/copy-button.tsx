"use client";

import { useState } from "react";

/** Copies text, or a path on this site as a full link. */
export function CopyButton({
  text,
  path,
  children,
  done = "Copied",
  className,
}: {
  text?: string;
  path?: string;
  children: React.ReactNode;
  done?: string;
  className: string;
}) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(path ? window.location.origin + path : (text ?? ""));
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  }

  return (
    <button type="button" onClick={copy} className={className}>
      <span aria-live="polite">{state === "done" ? done : state === "failed" ? "Couldn’t copy" : children}</span>
    </button>
  );
}
