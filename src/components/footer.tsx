import { catalog } from "@/lib/engine/catalog";

/** "2026-12-16" -> "16 Dec 2026", without a timezone shift. */
export function formatChecked(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
  return `${d} ${month} ${y}`;
}

export function Footer() {
  return (
    <footer className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-line pt-6 text-[13px] text-faint">
      <span>
        Prices last checked {formatChecked(catalog.checked)}, by hand, from official provider pages.
      </span>
      <span>Made by Meterline</span>
    </footer>
  );
}
