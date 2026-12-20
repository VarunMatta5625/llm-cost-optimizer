import Link from "next/link";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto flex max-w-[880px] flex-col gap-4 px-4 pb-16 pt-16 sm:px-6">
        <h1 className="text-[28px] font-semibold tracking-[-0.01em]">That page doesn’t exist</h1>
        <p className="max-w-[560px] text-muted">The link may be mistyped or old. The estimate takes about two minutes and needs no sign-up.</p>
        <Link href="/" className="inline-flex min-h-11 items-center self-start rounded-xl bg-pri px-5 font-medium text-pri-fg no-underline">
          Estimate your savings
        </Link>
        <div className="pt-10">
          <Footer />
        </div>
      </main>
    </>
  );
}
