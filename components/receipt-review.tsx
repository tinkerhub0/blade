import { getMembers, getReceiptUrl, type Org, type Receipt } from "@/lib/data";
import { ReceiptDetails } from "./receipt-details";

export async function ReceiptReview({ org, receipt, userId }: { org: Org; receipt: Receipt; userId: string }) {
  const [url, members] = await Promise.all([getReceiptUrl(receipt.file_path), getMembers(org.id)]);
  return (
    <ReceiptDetails
      org={org}
      base={`/o/${org.slug}`}
      receipt={receipt}
      userId={userId}
      holding={members.find((member) => member.user_id === receipt.user_id)?.holding ?? 0}
      file={<ReceiptFile url={url} path={receipt.file_path} title={receipt.title} />}
    />
  );
}

function ReceiptFile({ url, path, title }: { url: string | null; path: string; title: string }) {
  const frame = "flex h-[420px] items-center justify-center overflow-hidden rounded-[20px] bg-desk lg:h-[610px]";
  if (!url) return <div className={`${frame} px-6 text-center text-muted`}>We couldn&rsquo;t open this file. Refresh to try again.</div>;
  if (path.endsWith(".pdf")) {
    return (
      <div>
        <iframe src={url} title={`Receipt for ${title}`} className={`${frame} w-full`} />
        <a href={url} target="_blank" rel="noreferrer" className="link mt-2 inline-block text-[15px]">
          Open the PDF
        </a>
      </div>
    );
  }
  return (
    <a href={url} target="_blank" rel="noreferrer" title="Open full size" className={frame}>
      {/* A private, expiring link, so there's nothing for the image optimizer to cache. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={`Receipt for ${title}`} className="max-h-full max-w-full object-contain" />
    </a>
  );
}
