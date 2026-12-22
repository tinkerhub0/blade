<script lang="ts">
  import { Form } from "#lib/forms.svelte.ts";
  import { outlineStrong, primary } from "#lib/ui.ts";
  import FormMessage from "./FormMessage.svelte";

  let { orgId, person }: { orgId: string; person: { id: string; name: string } } = $props();

  // svelte-ignore state_referenced_locally
  const form = new Form(`join ${person.id}`);
  const button = "h-10 rounded-[10px] px-4 text-[15px]";
</script>

<li class="border-t border-line py-3 first:border-t-0">
  <form method="POST" action="?/join" {@attach form.enhance} class="flex flex-wrap items-center justify-between gap-3">
    <input type="hidden" name="form" value={form.key} />
    <input type="hidden" name="org" value={orgId} />
    <input type="hidden" name="person" value={person.id} />
    <span class="text-[17px] font-medium break-words">{person.name}</span>
    <span class="flex gap-2">
      <button name="answer" value="yes" disabled={form.pending} class="{primary} {button}">Let them in</button>
      <button name="answer" value="no" disabled={form.pending} class="{outlineStrong} {button}">Decline</button>
    </span>
  </form>
  <FormMessage state={form.state} class="mt-2" />
</li>
