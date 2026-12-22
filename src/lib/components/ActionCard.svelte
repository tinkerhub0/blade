<script lang="ts">
  import type { ActionCardProps } from "#lib/types.ts";

  /** Something waiting on you, with one link to go and do it. */
  let { href, title, detail, action, dark }: ActionCardProps = $props();
</script>

<a
  {href}
  class="flex min-h-[84px] items-center justify-between gap-4 rounded-[16px] px-5 py-4 {dark
    ? 'bg-ink text-white hover:bg-[#2c2a42]'
    : 'border border-line bg-white hover:border-field'}"
>
  <span class="min-w-0">
    <span class="block text-[18px] leading-[25px] font-semibold">{title}</span>
    <span class="block text-[15px] leading-[21px] {dark ? 'text-lilac' : 'text-muted'}">{detail}</span>
  </span>
  <span class="shrink-0 text-[16.5px] font-semibold {dark ? '' : 'text-crimson-dark'}">{action}</span>
</a>
