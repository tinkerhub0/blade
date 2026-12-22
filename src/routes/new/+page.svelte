<script lang="ts">
  import Bar from "#lib/components/Bar.svelte";
  import FormMessage from "#lib/components/FormMessage.svelte";
  import MoneyInput, { boxedMoney } from "#lib/components/MoneyInput.svelte";
  import OrgTile from "#lib/components/OrgTile.svelte";
  import { Form } from "#lib/forms.svelte.ts";
  import { parseRupees, rupees } from "#lib/money.ts";
  import { inputTall, label, primary } from "#lib/ui.ts";

  const choices = [
    { value: "invite", title: "Invite only", detail: "Hidden. People join with a link you send them." },
    { value: "public", title: "Public", detail: "Anyone can see transactions, donate or ask to join." },
  ] as const;

  const form = new Form("create");
  let name = $state("");
  let budget = $state("");
  let visibility = $state<"invite" | "public">("public");
  const amount = $derived(parseRupees(budget) ?? 0);
  const shownName = $derived(name.trim() || "Your org");
</script>

<main class="mx-auto min-h-dvh max-w-[1120px] px-5 pt-6 pb-16 sm:px-8 lg:px-0 lg:pt-[33px]">
  <a href="/dashboard" class="-ml-1 inline-flex items-center gap-[10px] py-1 text-[17px] font-medium">
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M12 4l-6 6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    Dashboard
  </a>
  <h1 class="figure mt-8 text-[42px] leading-none tracking-[-0.034em] sm:text-[54px] lg:mt-[33.5px]">
    Create an org or event
  </h1>

  <div class="mt-8 grid items-start gap-10 lg:mt-[27.5px] lg:grid-cols-2 lg:gap-[50px]">
    <form method="POST" action="?/create" {@attach form.enhance}>
      <input type="hidden" name="form" value={form.key} />
      <label for="name" class={label}>Name</label>
      <!-- svelte-ignore a11y_autofocus -->
      <input
        id="name"
        name="name"
        bind:value={name}
        maxlength={60}
        autofocus
        autocomplete="off"
        placeholder="Monsoon Hack"
        class="{inputTall} mt-[6px] h-[54px]"
      />

      <label for="budget" class="{label} mt-[26px]">Starting budget</label>
      <div class="mt-[6px]">
        <MoneyInput id="budget" name="budget" bind:value={budget} look="{boxedMoney} h-[84px] text-[50px]" />
      </div>
      <p class="mt-[6px] text-[15px] leading-6 text-muted">You can raise it later, and donations add to it.</p>

      <fieldset class="mt-[25px]">
        <legend class={label}>Who can join</legend>
        <div class="mt-[8px] space-y-[11px]">
          {#each choices as choice (choice.value)}
            {const picked = $derived(visibility === choice.value)}
            <label
              class="flex gap-[14px] rounded-[14px] py-[13.5px] {picked
                ? 'border-2 border-crimson bg-white px-4'
                : 'border border-outline px-[17px] py-[14.5px]'}"
            >
              <input
                type="radio"
                name="visibility"
                value={choice.value}
                bind:group={visibility}
                class="mt-[2px] size-[22px] shrink-0 accent-crimson"
              />
              <span>
                <span class="block text-[17px] leading-[25px] font-semibold">{choice.title}</span>
                <span class="block text-[17px] leading-[25px]">{choice.detail}</span>
              </span>
            </label>
          {/each}
        </div>
      </fieldset>

      <FormMessage state={form.state} class="mt-4" />
      <button disabled={form.pending} class="{primary} mt-[26px] h-14 w-full rounded-[14px] text-[18px] font-bold">
        {amount ? `Create with ${rupees(amount)}` : "Create"}
      </button>
    </form>

    <aside aria-label="Preview" class="rounded-[24px] bg-ink px-6 py-8 text-white sm:px-[38px] sm:pt-[38px] sm:pb-[37px]">
      <div class="flex items-center gap-[15px]">
        <OrgTile name={shownName} class="size-[52px] rounded-[14px] bg-crimson text-[20px]" />
        <div class="min-w-0">
          <p class="truncate text-[21px] leading-7 font-semibold">{shownName}</p>
          <p class="text-[17px] leading-7 text-lilac">{visibility === "public" ? "Public org" : "Invite-only org"}</p>
        </div>
      </div>
      <p class="figure mt-[32.5px] text-[56px] break-words sm:text-[76px]">{rupees(amount)}</p>
      <p class="mt-[6px] text-[17px] leading-6 text-lilac">all free to spend</p>
      <div class="mt-8">
        <Bar size="preview" label="{rupees(amount)}, all free to spend" segments={[{ value: 1, class: "bg-pink" }]} />
      </div>
      <div class="mt-8 border-t border-white/15 pt-[22.5px] text-[17px]">
        <p class="font-semibold">As the owner, you</p>
        <ul class="mt-[10px] space-y-[9px] text-lilac-bright">
          <li>Approve or send back each receipt</li>
          <li>Pay people back from your own account</li>
          <li>Can send advances before anyone spends</li>
        </ul>
      </div>
    </aside>
  </div>
</main>
