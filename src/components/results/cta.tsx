"use client";

import { useState } from "react";
import { ctaBand, usd } from "@/lib/results-model";
import { SPEND_BANDS } from "@/lib/lead-options";
import type { ReportLink } from "./use-report";

const input = "min-h-12 w-full rounded-xl border border-line bg-bg px-3.5 text-base md:min-h-11 md:rounded-[10px] md:px-3";

interface Props {
  /** Monthly saving from the report, in dollars. */
  savings: number;
  /** What the flat committed-capacity discount would take off the optimised bill. */
  committedExtra: number;
  /** Model ids on the visitor's lines. Stored so a later price change can be checked against them. */
  models: string[];
  /** Saves the report (once) so the email can carry a link to it. */
  createLink: () => Promise<ReportLink>;
}

/**
 * The one offer on the page, chosen by how much there is to gain. Over $1,000 a month: a call.
 * Otherwise: an email when prices drop, with a plain admission when there is little to save.
 */
export function ResultsCta({ savings, committedExtra, models, createLink }: Props) {
  const band = ctaBand(savings);
  const call = band === "call";
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [saved, setSaved] = useState<{ url: string; emailed: boolean } | null>(null);

  const copy = {
    call: {
      title: "Keep more of it with Meterline",
      body: `Everything above you can do yourself. Meterline's committed-capacity pricing is the next layer: at a flat 20% off list price (our assumption, not a quote) it would take roughly a further ${usd(committedExtra)} a month off the optimised bill. A short call checks your numbers against a real invoice and says what is realistic.`,
      button: "Book a call",
      done: "Thanks. We will email you to find a time.",
    },
    alerts: {
      title: "Get told when prices drop for your stack",
      body: "Providers cut prices often. Leave your email and we will tell you when a change would move this estimate.",
      button: "Tell me when prices drop",
      done: "Done. We will email you when a price change would move this estimate.",
    },
    quiet: {
      title: "Nothing much to fix today",
      body: "Your setup is already close to the cheapest that meets your quality bar, so there is no saving to chase. Prices move often, though. Leave your email and we will tell you if a change alters that.",
      button: "Tell me when prices drop",
      done: "Done. We will email you if a price change alters this.",
    },
  }[band];

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "");
    setStatus("sending");
    setError("");
    try {
      // The request is still worth keeping if the link cannot be made.
      const link = await createLink().catch(() => null);
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: text("email"),
          intent: call ? "call" : "alerts",
          company: text("company"),
          role: text("role"),
          spendBand: text("spendBand") || undefined,
          savings,
          models,
          reportId: link?.id,
          website: text("website"),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; emailed?: boolean };
      if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");
      setSentTo(text("email"));
      setSaved(link ? { url: link.url, emailed: body.emailed === true } : null);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.");
      setStatus("idle");
    }
  }

  return (
    <section
      aria-labelledby="h-cta"
      data-bam="cta"
      className={`flex flex-col gap-4 rounded-2xl border bg-panel p-4 sm:p-6 ${call ? "border-pri" : "border-line"}`}
    >
      <div className="flex flex-col gap-1.5">
        <h2 id="h-cta" className="text-lg font-semibold">{copy.title}</h2>
        <p className="max-w-[720px] text-sm text-muted">{copy.body}</p>
      </div>

      {status === "done" ? (
        <div role="status" className="flex flex-col gap-1.5 text-sm">
          <p className="text-good">{copy.done} <span className="text-muted">({sentTo})</span></p>
          {saved && (
            <p className="text-muted">
              {saved.emailed ? "We emailed you the link to your report: " : "Your report is saved at this link: "}
              <a className="break-all text-fg underline" href={saved.url}>{saved.url}</a>
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-1.5 text-[13px] text-muted">
              Email
              <input name="email" type="email" required maxLength={254} autoComplete="email" inputMode="email" placeholder="you@company.com" className={input} />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] text-muted">
              Company (optional)
              <input name="company" maxLength={100} autoComplete="organization" className={input} />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] text-muted">
              Your role (optional)
              <input name="role" maxLength={100} autoComplete="organization-title" className={input} />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] text-muted">
              Monthly LLM spend (optional)
              <select name="spendBand" defaultValue="" className={input}>
                <option value="">Prefer not to say</option>
                {SPEND_BANDS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </label>
          </div>
          {/* People never see or fill this in; bots do. */}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="submit"
              disabled={status === "sending"}
              className="min-h-12 rounded-xl bg-pri px-5 font-medium text-pri-fg disabled:opacity-60 md:min-h-11"
            >
              {status === "sending" ? "Sending…" : copy.button}
            </button>
            <p className="text-xs text-faint">Saves this report at a link anyone you send it to can open. We keep your email to reply and for nothing else. No account needed.</p>
          </div>
          <p role="alert" className="text-sm text-bad empty:hidden">{error}</p>
        </form>
      )}
    </section>
  );
}
