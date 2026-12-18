import Link from "next/link";

export default function ReportNotFound() {
  return (
    <main className="mx-auto flex max-w-[880px] flex-col gap-3 px-4 py-16 sm:px-6">
      <h1 className="text-2xl font-semibold">We can’t find that report</h1>
      <p className="text-muted">
        Check the link, or <Link href="/" className="underline">estimate your own savings</Link>.
      </p>
    </main>
  );
}
