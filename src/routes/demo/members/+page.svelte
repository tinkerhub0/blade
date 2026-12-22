<script lang="ts">
  import AdvanceForm from "#lib/components/AdvanceForm.svelte";
  import MembersTable from "#lib/components/MembersTable.svelte";
  import { readMembers } from "#lib/demo/data.ts";
  import { BASE, useDemo } from "#lib/demo/demo.svelte.ts";
  import { firstName } from "#lib/text.ts";

  const demo = useDemo();
  const org = $derived(demo.org);
  const members = $derived(readMembers(demo.state));
</script>

<h1 class="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Members</h1>
<p class="mt-2 text-[17px] leading-6 text-muted">
  {org.is_owner
    ? "Money you send someone ahead of time sits next to their name until their receipts use it up."
    : "Money sent ahead of time sits next to someone’s name until their receipts use it up."}
</p>
<MembersTable {members} userId={demo.me!} isOwner={org.is_owner} base={BASE} />
{#if org.is_owner}
  <div class="mt-[27.5px] grid items-start gap-6 lg:grid-cols-2">
    <AdvanceForm
      orgId=""
      people={members
        .filter((member) => !member.is_owner)
        .map(({ user_id, name }) => ({ id: user_id, first: firstName(name), label: firstName(name) }))}
      free={org.free}
      local={demo.advance}
    />
  </div>
{/if}
