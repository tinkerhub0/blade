<script lang="ts">
  import { initials } from "#lib/text.ts";

  let { name, size }: { name: string; size: 36 | 40 } = $props();
</script>

<span
  aria-hidden="true"
  class="flex shrink-0 items-center justify-center rounded-full bg-rose text-[15px] font-bold text-wine {size === 40
    ? 'size-10'
    : 'size-9'}"
>
  {initials(name)}
</span>
