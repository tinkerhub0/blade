import { initials } from "@/lib/text";

export function Avatar({ name, size }: { name: string; size: 36 | 40 }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-rose text-[15px] font-bold text-wine ${
        size === 40 ? "size-10" : "size-9"
      }`}
    >
      {initials(name)}
    </span>
  );
}

export function OrgTile({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center font-semibold text-white ${className}`}>
      {initials(name)}
    </span>
  );
}
