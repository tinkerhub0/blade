import type { LayoutServerLoad } from "./$types";

/** Dates in the demo count back from now, so they're worked out per visit and shared with the browser. */
export const load: LayoutServerLoad = () => ({
  now: Date.now(),
  title: "Demo · Blade",
  description: "Try Blade with made-up people and money. No account needed.",
});
