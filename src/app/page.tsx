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

const faq = (checked: string): ReadonlyArray<readonly [string, string | readonly string[]]> =>
  [
    ["Is my data stored?", [
      "Your description goes to an AI model only to pull out the numbers. We don’t save the text, but the AI provider may process it under its own terms.",
      "Your workload lines stay in your own browser until you share a report or leave your email.",
      "Share a report, or leave your email on the results page, and the workload numbers are saved so the link can show them. A shared report holds no email, company or line names.",
      "Ask for a call or price-drop emails and we also keep your email, any details you type, the models on your lines and the rounded saving, to reply to you.",
    ]],
    ["How accurate is this?", `Prices come from official provider pages, checked on ${checked}. Quality uses one general benchmark, not a test on your task, so test before switching. Values we had to guess are marked “inferred”; the closer your numbers, the closer the estimate.`],
    ["Does AI do the calculation?", "No. AI only reads your description. Pricing, caching, batch and routing are plain code: the same inputs always give the same answer."],
    ["Why is committed capacity shown apart?", "It is an assumed flat 20% discount that depends on a contract, so it is kept out of the totals. The totals are what you can do on your own."],
    ["Who makes this, and what does it cost?", "Meterline, which sells committed LLM capacity and a routing gateway. Tokenwise is its free tool and needs no sign-up. We only offer a call when the estimate shows more than $1,000 a month in savings."],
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
            {EXAMPLES.map(([who, figure, note], i) => (
              <div key={who} className={`${i > 0 ? "hidden sm:flex" : "flex"} flex-col gap-1.5 rounded-[14px] border border-dashed border-line p-4`}>
                <span className="text-[13px] text-muted">{who}</span>
                <span className="text-xl font-medium tabular-nums">{figure}</span>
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
              {typeof a === "string" ? (
                <p className="px-4 pb-4 text-sm text-muted">{a}</p>
              ) : (
                <ul className="flex list-disc flex-col gap-1.5 pb-4 pl-9 pr-4 text-sm text-muted">
                  {a.map((point) => <li key={point}>{point}</li>)}
                </ul>
              )}
            </details>
          ))}
        </section>

        <Footer />
      </main>
    </>
  );
}
