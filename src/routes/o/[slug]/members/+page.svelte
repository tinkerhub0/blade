<script lang="ts">
  import AdvanceForm from "#lib/components/AdvanceForm.svelte";
  import JoinRequest from "#lib/components/JoinRequest.svelte";
  import MembersTable from "#lib/components/MembersTable.svelte";
  import WhoCanJoin from "#lib/components/WhoCanJoin.svelte";
  import { card } from "#lib/ui.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const { org, owner } = $derived(data);
</script>

<h1 class="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">Members</h1>
<p class="mt-2 text-[17px] leading-6 text-muted">
  {org.is_owner
    ? "Money you send someone ahead of time sits next to their name until their receipts use it up."
    : "Money sent ahead of time sits next to someone’s name until their receipts use it up."}
</p>

<MembersTable members={data.members} userId={data.userId} isOwner={org.is_owner} base="/o/{org.slug}" />

{#if owner}
  {#if owner.asking.length > 0}
    <section class="{card} mt-7 px-5 pt-6 pb-3 sm:px-[26px]">
      <h2 class="display text-[25px] leading-9">Asking to join</h2>
      <ul class="mt-2">
        {#each owner.asking as person (person.id)}
          <JoinRequest orgId={org.id} {person} />
        {/each}
      </ul>
    </section>
  {/if}
  <div class="mt-[27.5px] grid items-start gap-6 lg:grid-cols-2">
    <AdvanceForm orgId={org.id} people={owner.people} free={org.free} />
    <WhoCanJoin orgId={org.id} visibility={org.visibility} invitePath={owner.invitePath} />
  </div>
{/if}
