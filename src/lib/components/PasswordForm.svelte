<script lang="ts">
  import { Form } from "#lib/forms.svelte.ts";
  import { inputTall, label, primary, wide } from "#lib/ui.ts";
  import FormMessage from "./FormMessage.svelte";

  let { action, field, button }: { action: string; field: "email" | "password"; button: string } = $props();

  // svelte-ignore state_referenced_locally
  const form = new Form(field);
  const isEmail = $derived(field === "email");
</script>

<form method="POST" {action} {@attach form.enhance} class="mt-8">
  <input type="hidden" name="form" value={form.key} />
  <label for={field} class={label}>{isEmail ? "Email" : "New password"}</label>
  <input
    id={field}
    name={field}
    type={field}
    required
    minlength={isEmail ? undefined : 8}
    autocomplete={isEmail ? "email" : "new-password"}
    placeholder={isEmail ? "you@example.com" : "At least 8 characters"}
    class="{inputTall} mt-[6px] h-[54px]"
  />
  <FormMessage state={form.state} class="mt-3" />
  <button disabled={form.pending} class="{primary} {wide} mt-[14px] font-bold">{button}</button>
</form>
