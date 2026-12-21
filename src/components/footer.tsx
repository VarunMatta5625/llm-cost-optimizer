import Link from "next/link";
import { catalog } from "@/lib/engine/catalog";
import { REPO_URL } from "@/lib/site";

/** "2026-12-16" -> "16 Dec 2026", without a timezone shift. */
export function formatChecked(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
  return `${d} ${month} ${y}`;
}

const link = "inline-flex min-h-9 items-center underline decoration-line underline-offset-4 hover:text-fg";

export function Footer() {
  return (
    <footer className="flex flex-col gap-3 border-t border-line pt-6 text-[13px] text-faint">
      <span>Prices last checked {formatChecked(catalog.checked)} against official provider pages.</span>
      <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <Link href="/#faq" className={link}>How your data is used</Link>
        <a href={`${REPO_URL}/blob/main/PRICING_SOURCES.md`} target="_blank" rel="noopener noreferrer" className={link}>Pricing sources</a>
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={link}>Source code</a>
        <span className="sm:ml-auto">Tokenwise is a free tool from Meterline</span>
      </nav>
      <span>The name is inspired by EDWISE, an education consultancy.</span>
    </footer>
  );
}
