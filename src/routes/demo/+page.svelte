<script lang="ts">
  import Overview from "#lib/components/Overview.svelte";
  import { owed, pendingDonations, pendingReceipts, readLedger, readMembers } from "#lib/demo/data.ts";
  import { BASE, DONATE, useDemo } from "#lib/demo/demo.svelte.ts";
  import { memberCards, ownerCards } from "#lib/tasks.ts";

  const demo = useDemo();
  const { state, org, me } = $derived(demo);
  const sentBack = $derived(
    state.receipts.filter((receipt) => receipt.user_id === me && receipt.status === "sent_back"),
  );
  const member = $derived(readMembers(state).find(({ user_id }) => user_id === me));
</script>

<Overview
  {org}
  base={BASE}
  donationPage={DONATE}
  entries={readLedger(state, me)}
  cards={org.is_owner
    ? ownerCards(org, BASE, pendingReceipts(state), owed(state), [])
    : memberCards(org, BASE, member, sentBack)}
  donations={org.is_owner ? pendingDonations(state) : []}
  raise={demo.raise}
  answer={demo.answer}
/>
