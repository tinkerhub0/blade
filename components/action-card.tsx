import Link from "next/link";

export type ActionCardProps = { href: string; title: string; detail: string; action: string; dark?: boolean };

/** Something waiting on you, with one link to go and do it. */
export function ActionCard({ href, title, detail, action, dark }: ActionCardProps) {
  return (
    <Link
      href={href}
      className={`flex min-h-[84px] items-center justify-between gap-4 rounded-[16px] px-5 py-4 ${
        dark ? "bg-ink text-white hover:bg-[#2c2a42]" : "border border-line bg-white hover:border-field"
      }`}
    >
      <span className="min-w-0">
        <span className="block text-[18px] leading-[25px] font-semibold">{title}</span>
        <span className={`block text-[15px] leading-[21px] ${dark ? "text-lilac" : "text-muted"}`}>{detail}</span>
      </span>
      <span className={`shrink-0 text-[16.5px] font-semibold ${dark ? "" : "text-crimson-dark"}`}>{action}</span>
    </Link>
  );
}
