<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import { navigating } from "$app/state";
  import Avatar from "#lib/components/Avatar.svelte";
  import Logo from "#lib/components/Logo.svelte";
  import OrgTile from "#lib/components/OrgTile.svelte";
  import Segmented from "#lib/components/Segmented.svelte";
  import SideNav from "#lib/components/SideNav.svelte";
  import * as demoData from "#lib/demo/data.ts";
  import { BASE, DONATE, Demo, setDemo } from "#lib/demo/demo.svelte.ts";
  import NextStep from "#lib/demo/NextStep.svelte";
  import { nextStep } from "#lib/demo/next-step.ts";
  import { orgLinks } from "#lib/tasks.ts";
  import { count } from "#lib/text.ts";
  import type { LayoutProps } from "./$types";

  let { data, children }: LayoutProps = $props();

  // svelte-ignore state_referenced_locally
  const demo = setDemo(new Demo(data.now));
  afterNavigate(() => (demo.heading = null));

  /** True while the next page loads, which can take seconds on a slow phone. It fades the page. */
  const moving = $derived(!!navigating.to);
  const org = $derived(demo.org);
  const name = $derived(demoData.names[demo.me!]);
  const step = $derived(nextStep(demo.state, demo.path, demo.viewer));
</script>

<header
  class="flex flex-wrap items-center justify-between gap-x-2 gap-y-3 bg-ink px-5 py-3 text-white sm:gap-x-6 sm:px-8 lg:pl-6"
>
  <p class="text-[15px]">
    <strong class="font-semibold">Demo.</strong> Nothing here is real or saved.
  </p>
  <div class="flex items-center gap-3 max-lg:order-last max-lg:w-full">
    <span aria-hidden="true" class="shrink-0 text-[15px] text-lilac max-sm:hidden">See it as</span>
    <Segmented
      small
      class="flex-1 text-ink lg:w-[400px]"
      label="See it as"
      value={demo.viewer}
      onchange={(next) => demo.become(next)}
      options={[
        { value: "anjali", label: "Anjali, owner" },
        { value: "dev", label: "Dev, member" },
        { value: "visitor", label: "Visitor" },
      ]}
    />
  </div>
  <p
    class="flex gap-5 text-[15px] font-medium [&>*]:underline [&>*]:underline-offset-4 [&>*:focus-visible]:outline-white"
  >
    <button type="button" onclick={() => demo.startOver()}>Start over</button>
    <a href="/login" class="max-sm:hidden">Create an account</a>
  </p>
</header>

<!-- The room at the bottom of each page is for the next step, which floats over it. -->
<!-- Fades only if the next page takes more than a moment, so fast connections see nothing. -->
{#key demo.round}
  <div
    aria-busy={moving}
    class={moving ? "cursor-progress opacity-60 transition-opacity delay-150 duration-200" : undefined}
  >
    {#if demo.path === DONATE}
      <div class="pb-24">{@render children()}</div>
    {:else}
      <div class="lg:flex">
        <aside
          class="px-5 pt-5 sm:px-8 lg:sticky lg:top-0 lg:h-dvh lg:w-[233.5px] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-line lg:px-4 lg:pt-[33px] lg:pb-6"
        >
          <div class="flex items-center justify-between">
            <span class="lg:ml-2">
              <Logo look="sidebar" />
            </span>
            <span class="lg:hidden">
              <Avatar {name} size={36} />
            </span>
          </div>
          <div
            class="mt-5 flex h-[60.5px] items-center gap-[10px] rounded-[14px] border border-line bg-white px-[10px] lg:mt-[29.5px]"
          >
            <OrgTile name={org.name} class="size-9 rounded-[10px] bg-ink text-[15px]" />
            <span class="min-w-0">
              <span class="block truncate text-[15px] leading-5 font-semibold">{org.name}</span>
              <span class="block text-[13px] leading-[19px] text-muted">{count(org.members, "member")}</span>
            </span>
          </div>
          <SideNav
            label={org.name}
            links={orgLinks(
              org,
              BASE,
              DONATE,
              demoData.pendingReceipts(demo.state).length,
              demoData.owed(demo.state).length,
            )}
          />
          <div class="mt-6 hidden items-center gap-[10px] border-t border-line px-2 pt-4 lg:flex">
            <Avatar {name} size={36} />
            <span class="min-w-0">
              <span class="block truncate text-[15px] leading-5 font-semibold">{name}</span>
              <span class="block text-[13px] leading-[19px] text-muted">{org.is_owner ? "Owner" : "Member"}</span>
            </span>
          </div>
        </aside>
        <main class="min-w-0 flex-1 px-5 pb-36 sm:px-8 lg:px-10">
          <div class="mx-auto max-w-[960px]">{@render children()}</div>
        </main>
      </div>
    {/if}
  </div>
{/key}

{#key demo.round}
  <NextStep {step} onGo={() => step.go && demo.become(step.go.as, step.go.href)} />
{/key}
