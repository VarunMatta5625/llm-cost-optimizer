import Link from "next/link";

export default function ReportNotFound() {
  return (
    <main className="mx-auto flex max-w-[880px] flex-col gap-4 px-4 py-16 sm:px-6">
      <h1 className="text-[28px] font-semibold tracking-[-0.01em]">We can’t find that report</h1>
      <p className="max-w-[560px] text-muted">Check the link. If it was copied, part of it may be missing.</p>
      <Link href="/" className="inline-flex min-h-11 items-center self-start rounded-xl bg-pri px-5 font-medium text-pri-fg no-underline">
        Estimate your own savings
      </Link>
    </main>
  );
}
