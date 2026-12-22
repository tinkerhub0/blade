<script lang="ts" module>
  import type { Member } from "#lib/types.ts";

  function describe(member: Member, you: boolean) {
    const { approved, in_review } = member;
    const receipts =
      approved && in_review
        ? `${approved} approved, ${in_review} in review`
        : approved
          ? `${approved} ${approved === 1 ? "receipt" : "receipts"} approved`
          : in_review
            ? `${in_review} ${in_review === 1 ? "receipt" : "receipts"} in review`
            : "No receipts yet";
    if (member.is_owner) return you ? "Owner, you" : "Owner";
    return you ? `You · ${receipts}` : receipts;
  }
</script>

<script lang="ts">
  import { rupees } from "#lib/money.ts";

  let { members, userId, isOwner, base }: { members: Member[]; userId: string; isOwner: boolean; base: string } =
    $props();

  const total = (key: "given" | "used" | "holding" | "owed") => members.reduce((sum, member) => sum + member[key], 0);
  const number = "text-right tabular-nums sm:px-[18px]";
  /** Empty cells hide on phones, and show a dash in the table. */
  const shown = "flex items-center justify-between py-[2px] sm:py-0";
  const empty = "hidden text-muted";
</script>

{#snippet label(text: string)}<span class="text-[14.5px] text-muted sm:hidden">{text}</span>{/snippet}

<div class="mt-[30.5px] overflow-hidden rounded-[20px] border border-line bg-white">
  <table class="block w-full text-left text-[16px] sm:table sm:table-fixed">
    <colgroup class="hidden sm:table-column-group">
      <col />
      <col class="w-[17%]" />
      <col class="w-[16%]" />
      <col class="w-[17%]" />
      <col class="w-[16%]" />
    </colgroup>
    <thead class="hidden sm:table-header-group">
      <tr
        class="h-[43px] text-[14.5px] text-muted [&>th]:px-[18px] [&>th]:font-medium [&>th:not(:first-child)]:text-right"
      >
        <th>Person</th>
        <th>Advance given</th>
        <th>Used</th>
        <th>Still holding</th>
        <th>Owed to them</th>
      </tr>
    </thead>
    <tbody class="block sm:table-row-group">
      {#each members as member (member.user_id)}
        <tr
          class="block border-t border-[#e8e8ee] px-4 py-3 first:border-t-0 sm:table-row sm:h-[72.6px] sm:border-0 [&>td]:sm:border-t [&>td]:sm:border-[#e8e8ee]"
        >
          <td class="block sm:table-cell sm:px-[18px]">
            <span class="block font-semibold sm:truncate sm:leading-[22px]">{member.name}</span>
            <span class="block text-[14.5px] leading-5 text-muted">{describe(member, member.user_id === userId)}</span>
          </td>
          {#if member.given > 0}
            <td class="{number} sm:table-cell {shown}">{@render label("Advance given")}{rupees(member.given)}</td>
            <td class="{number} sm:table-cell {shown}">{@render label("Used")}{rupees(member.used)}</td>
          {:else}
            <td class="{number} sm:table-cell {empty}">–</td>
            <td class="{number} sm:table-cell {empty}">–</td>
          {/if}
          {#if member.holding > 0}
            <td class="{number} sm:table-cell {shown}">
              {@render label("Still holding")}<span
                class="inline-flex h-[30px] items-center rounded-full bg-blush px-[11px] font-semibold text-wine sm:-mr-0"
                >{rupees(member.holding)}</span
              >
            </td>
          {:else if member.given > 0}
            <td class="{number} sm:table-cell {shown}">{@render label("Still holding")}{rupees(0)}</td>
          {:else}
            <td class="{number} sm:table-cell {empty}">–</td>
          {/if}
          {#if member.owed > 0}
            <td class="{number} sm:table-cell {shown}">
              {@render label("Owed to them")}{#if isOwner}<a href="{base}/payouts" class="link font-semibold"
                  >{rupees(member.owed)}</a
                >{:else}<span class="font-semibold">{rupees(member.owed)}</span>{/if}
            </td>
          {:else}
            <td class="{number} sm:table-cell {empty}">–</td>
          {/if}
        </tr>
      {/each}
    </tbody>
    <tfoot class="hidden sm:table-footer-group">
      <tr class="h-[53px] bg-paper font-semibold [&>td]:border-t [&>td]:border-[#e8e8ee]">
        <td class="px-[18px]">Total</td>
        <td class={number}>{rupees(total("given"))}</td>
        <td class={number}>{rupees(total("used"))}</td>
        <td class={number}>{rupees(total("holding"))}</td>
        <td class={number}>{rupees(total("owed"))}</td>
      </tr>
    </tfoot>
  </table>
</div>
