import Link from "next/link";
import type { Receipt } from "@/lib/data";
import { rupees } from "@/lib/money";

export function ReceiptQueue({ slug, receipts, current }: { slug: string; receipts: Receipt[]; current: string }) {
  return (
    <ul className="mt-[27px] flex gap-[10px] overflow-x-auto pb-px">
      {receipts.map((receipt) => {
        const active = receipt.id === current;
        return (
          <li key={receipt.id} className="shrink-0">
            <Link
              href={`/o/${slug}/receipts/${receipt.id}`}
              aria-current={active ? "true" : undefined}
              className={`block rounded-[14px] border px-[18px] py-[9px] ${
                active ? "border-ink bg-ink text-white" : "border-outline bg-white hover:border-field"
              }`}
            >
              <span className="flex max-w-[260px] text-[16px] leading-[21px] font-semibold">
                <span className="truncate">{receipt.title}</span>
                <span className="shrink-0">, {rupees(receipt.amount)}</span>
              </span>
              <span className="block text-[14px] leading-[19px]">{receipt.name} · Needs review</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
