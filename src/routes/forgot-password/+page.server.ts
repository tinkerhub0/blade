import { sendReset } from "#lib/server/auth.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = () => ({ title: "Reset your password · Blade" });

export const actions: Actions = { send: sendReset };
