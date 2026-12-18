import { DescribeCard } from "@/components/describe-card";
import { Footer, formatChecked } from "@/components/footer";
import { Header } from "@/components/header";
import { catalog } from "@/lib/engine/catalog";

const HOW = [
  ["01", "You describe the jobs", "An AI model reads out models, volumes and token counts. Or skip it and use the form."],
  ["02", "You check every value", "Guesses are marked “inferred”. Nothing is priced until you've seen it."],
  ["03", "Code does the maths", "Model change, caching and batch, in a fixed order, from official prices."],
] as const;

const EXAMPLES = [
  ["Support software, 3 lines", "$18,400 → $2,950", "Mostly a model change on chat"],
  ["Legal-tech startup, 2 lines", "$4,100 → $1,600", "Caching and overnight batch"],
  ["Developer tools, 5 lines", "$9,800 → $6,050", "Routing easy reviews"],
] as const;

const faq = (checked: string) =>
  [
    ["Is my data stored?", "Your description goes to an AI model only to pull out the numbers, and we don’t save the text. The AI provider may process it under its own terms. Your lines stay in your own browser until you share a report. If you ask for a call or price-drop emails, we keep your email, any details you type, the models on your lines and the rounded saving, to reply to you. If you share a report or leave your email on the results page, the workload numbers are saved so the link can show them. A shared report holds no email, company or line names."],
    ["How accurate is this?", `Prices come from official provider pages, checked by hand on ${checked}. Quality uses one general benchmark, not a test on your task, so test before switching. Values we had to guess are marked “inferred”; the closer your numbers, the closer the estimate.`],
    ["Does AI do the calculation?", "No. AI only reads your description. Pricing, caching, batch and routing are plain code: the same inputs always give the same answer."],
    ["Why is committed capacity shown apart?", "It is an assumed flat 20% discount that depends on a contract, so it is kept out of the totals. The totals are what you can do on your own."],
    ["Who makes this, and what does it cost?", "Meterline, which sells LLM cost optimisation. The tool is free and needs no sign-up. We only offer a call when the estimate shows more than $1,000 a month in savings."],
  ] as const;

export default function Home() {
  const aiEnabled = process.env.AI_INTAKE_ENABLED === "true";
  const checked = formatChecked(catalog.checked);

  return (
    <>
      <Header step={1} />
      <main className="mx-auto flex max-w-[880px] flex-col gap-7 px-4 pb-16 pt-12 sm:px-6 sm:pt-[72px]">
        <div className="flex flex-col gap-3">
          <h1 className="text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] sm:text-[40px]">
            How much could your team save on LLM APIs?
          </h1>
          <p className="max-w-[640px] text-[17px] text-muted">
            Describe the LLM work you run. We price it from official provider pricing and find the
            cheapest setup that keeps your quality bar.
          </p>
        </div>

        <DescribeCard aiEnabled={aiEnabled} />

        <p className="-mt-3 flex items-start gap-2 text-[13px] text-faint">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="mt-[3px] flex-none">
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          <span>
            Your text goes to an AI model only to pull out the numbers. We don&apos;t save it, but
            the AI provider may process it under its own terms. Don&apos;t paste real prompts, API
            keys or customer data.
          </span>
        </p>

        <section aria-labelledby="how" className="grid gap-4 pt-6 sm:grid-cols-3">
          <h2 id="how" className="text-[15px] font-semibold sm:col-span-3">How it works</h2>
          {HOW.map(([n, title, body]) => (
            <div key={n} className="flex flex-col gap-1.5">
              <span className="font-mono text-[13px] text-faint">{n}</span>
              <span className="font-medium">{title}</span>
              <span className="text-sm text-muted">{body}</span>
            </div>
          ))}
        </section>

        <section aria-labelledby="proof" className="flex flex-col gap-3.5 pt-6">
          <div className="flex items-center gap-2.5">
            <h2 id="proof" className="text-[15px] font-semibold">What an estimate looks like</h2>
            <span className="rounded-[5px] border border-dashed border-faint px-[7px] py-px text-[11px] font-semibold tracking-wider text-muted">
              MOCKED EXAMPLE
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {EXAMPLES.map(([who, figure, note]) => (
              <div key={who} className="flex flex-col gap-1.5 rounded-[14px] border border-dashed border-line p-4">
                <span className="text-[13px] text-muted">{who}</span>
                <span className="font-mono text-xl">{figure}</span>
                <span className="text-[13px] text-faint">{note}</span>
              </div>
            ))}
          </div>
          <p className="text-[13px] text-faint">
            Made-up examples to show the format. They are not customers or real results.
          </p>
        </section>

        <section id="faq" aria-labelledby="faq-h" className="flex flex-col gap-2.5 pt-6">
          <h2 id="faq-h" className="mb-1.5 text-[15px] font-semibold">Questions</h2>
          {faq(checked).map(([q, a]) => (
            <details key={q} className="rounded-xl border border-line bg-panel">
              <summary className="flex min-h-12 items-center justify-between gap-4 px-4 font-medium">
                {q}
                <svg className="chev flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <p className="px-4 pb-4 text-sm text-muted">{a}</p>
            </details>
          ))}
        </section>

        <Footer />
      </main>
    </>
  );
}
