import Link from "next/link";

const STEPS = ["Describe", "Review", "Results"] as const;

export function Header({ step }: { step: 1 | 2 | 3 }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 no-underline">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 18a8 8 0 1 1 16 0" />
            <path d="M12 18l4-6" />
          </svg>
          <span className="font-semibold">Meterline</span>
          <span className="text-faint">/</span>
          <span className="text-muted">LLM Cost Optimizer</span>
        </Link>
        <nav aria-label="Progress" className="hidden items-center gap-1.5 text-[13px] sm:flex">
          {STEPS.map((name, i) => (
            <span
              key={name}
              aria-current={i + 1 === step ? "step" : undefined}
              className={
                i + 1 === step
                  ? "rounded-full bg-panel-2 px-2.5 py-1 font-medium"
                  : "px-1.5 py-1 text-faint"
              }
            >
              {i + 1} {name}
            </span>
          ))}
        </nav>
        <p className="text-[13px] text-faint sm:hidden" aria-label={`Step ${step} of 3`}>
          Step {step} of 3
        </p>
        <div className="flex items-center gap-4 text-[13px] text-muted">
          <span>Free · no sign-up</span>
          <Link href="/#faq" className="hover:text-fg">FAQ</Link>
        </div>
      </div>
    </header>
  );
}
