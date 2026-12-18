import { createHash } from "node:crypto";
import { allowHit, ipKey } from "./abuse";
import { catalog } from "./engine/catalog";
import { analyse } from "./engine/engine";
import { EMAIL_DAILY_LIMIT, EMAIL_PER_ADDRESS_LIMIT, EMAIL_TIMEOUT_MS, EMAIL_WINDOW_SECONDS } from "./limits";
import { getReport } from "./reports";
import { QUIET_COPY, quietReason, usd } from "./results-model";
import { SITE_URL } from "./site";

export interface EmailDeps {
  env: Record<string, string | undefined>;
  allowHit: typeof allowHit;
  getReport: typeof getReport;
  fetch: typeof fetch;
}

const real: EmailDeps = { env: process.env, allowHit, getReport, fetch: (...a) => fetch(...a) };

/**
 * Email the link to a saved report. The message holds only our own words, the link and a figure
 * the engine computed: nothing the visitor typed, so it cannot carry someone else's text to a
 * stranger. Returns false (never throws) when email is off, limited or failing.
 */
export async function emailReport(reportId: string, to: string, deps: EmailDeps = real): Promise<boolean> {
  const { RESEND_API_KEY: key, EMAIL_FROM: from } = deps.env;
  if (!key || !from) return false;
  try {
    const report = await deps.getReport(reportId);
    if (!report) return false;
    if (!(await deps.allowHit(ipKey("mail", to), EMAIL_PER_ADDRESS_LIMIT, EMAIL_WINDOW_SECONDS))) return false;
    if (!(await deps.allowHit("mail:all", EMAIL_DAILY_LIMIT, EMAIL_WINDOW_SECONDS))) return false;

    const result = analyse(report.lines, catalog);
    const { savings } = result;
    const quiet = quietReason(result, catalog);
    const figure = quiet
      ? QUIET_COPY[quiet].yours
      : `We estimate you could save about ${usd(savings)} a month (${usd(savings * 12)} a year).`;
    const url = `${SITE_URL}/r/${reportId}`;
    const text = `${figure}\n\nYour report: ${url}\n\nThe estimate uses public list prices and one general benchmark, so test a cheaper model on your own task before switching.\n\nMeterline`;

    const response = await deps.fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `report/${reportId}/${createHash("sha256").update(to).digest("hex").slice(0, 32)}`,
      },
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
      body: JSON.stringify({ from, to: [to], subject: "Your LLM cost report", text }),
    });
    return response.ok;
  } catch {
    return false;
  }
}
