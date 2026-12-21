import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

const STEPS = ["Describe", "Review", "Results"] as const;

const Logo = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="flex-none">
    <path d="M4 18a8 8 0 1 1 16 0" />
    <path d="M12 18l4-6" />
  </svg>
);

/** Without a step (a shared report, a missing page) the progress trail is left out; `label` names the page instead. */
export function Header({ step, label }: { step?: 1 | 2 | 3; label?: string }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg md:static">
      {/* Phone: one compact row, with the extras in a menu. */}
      <div className="relative flex h-14 items-center gap-2 pl-4 pr-2 md:hidden">
        <Link href="/" aria-label="LLM Cost Optimizer, home" className="flex min-w-0 items-center gap-2 no-underline">
          <Logo size={20} />
          <span className="truncate text-[15px] font-semibold">LLM Cost Optimizer</span>
        </Link>
        <span className="ml-auto whitespace-nowrap text-xs text-muted">{step ? `Step ${step} of 3` : label}</span>
        <ThemeToggle />
        <details className="group">
          <summary aria-label="Menu" className="flex size-11 items-center justify-center rounded-lg">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </summary>
          <div className="absolute right-2 top-14 z-30 w-56 rounded-xl border border-line bg-panel p-1.5 shadow-lg">
            <p className="px-3 py-2 text-[13px] text-faint">Free · no sign-up</p>
            <Link href="/#faq" className="flex min-h-11 items-center rounded-lg px-3 hover:bg-panel-2">FAQ</Link>
          </div>
        </details>
      </div>

      <div className="mx-auto hidden max-w-[1120px] flex-wrap items-center justify-between gap-4 px-6 py-4 md:flex">
        <Link href="/" className="flex items-center gap-2.5 no-underline">
          <Logo size={22} />
          <span className="font-semibold">Tokenwise</span>
          <span className="text-faint">/</span>
          <span className="text-muted">LLM Cost Optimizer</span>
        </Link>
        <nav aria-label="Progress" className="flex items-center gap-1.5 text-[13px]">
          {step && STEPS.map((name, i) => (
            <span
              key={name}
              aria-current={i + 1 === step ? "step" : undefined}
              className={i + 1 === step ? "rounded-full bg-panel-2 px-2.5 py-1 font-medium" : "px-1.5 py-1 text-faint"}
            >
              {i + 1} {name}
            </span>
          ))}
        </nav>
        <div className="flex items-center gap-4 text-[13px] text-muted">
          <span>Free · no sign-up</span>
          <Link href="/#faq" className="hover:text-fg">FAQ</Link>
          <ThemeToggle className="-mr-2" />
        </div>
      </div>
    </header>
  );
}
