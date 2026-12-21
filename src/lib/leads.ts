import { z } from "zod";
import { allowHit, ipKey } from "./abuse";
import { sql } from "./db";
import { emailReport } from "./email";
import { SPEND_BANDS } from "./lead-options";
import { LEAD_PER_IP_LIMIT, LEAD_WINDOW_SECONDS } from "./limits";
import { REPORT_ID } from "./report-id";
import { MAX_LINES } from "./workload";

/** What the visitor asked for: a call with Tokenwise, or an email when prices drop. */
export const INTENTS = ["call", "alerts"] as const;

const optionalText = (max: number) =>
  z.string().trim().max(max).transform((v) => v || undefined).optional();

/** The trust boundary for the lead form: every field is bounded before it reaches the database. */
export const leadSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  intent: z.enum(INTENTS),
  company: optionalText(100),
  role: optionalText(100),
  spendBand: z.enum(SPEND_BANDS).optional(),
  savings: z.number().min(0).max(1e9).optional(),
  models: z.array(z.string().trim().min(1).max(80)).max(MAX_LINES).default([]),
  /** The shared report saved with this request, if one could be made. */
  reportId: z.string().regex(REPORT_ID).optional(),
  /** Hidden field that people never fill in. Anything here means a bot. */
  website: z.string().max(200).optional(),
});

export type Lead = z.output<typeof leadSchema>;

/** Every way a submission can fail. The message is safe to show. */
export class LeadError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function saveLead(l: Lead): Promise<void> {
  await sql()`
    INSERT INTO leads (email, intent, company, role, spend_band, monthly_savings_usd, models, report_id)
    VALUES (${l.email}, ${l.intent}, ${l.company ?? null}, ${l.role ?? null}, ${l.spendBand ?? null},
            ${l.savings === undefined ? null : Math.round(l.savings)}, ${l.models}::text[], ${l.reportId ?? null})
    ON CONFLICT (email, intent) DO UPDATE SET
      company = COALESCE(EXCLUDED.company, leads.company),
      role = COALESCE(EXCLUDED.role, leads.role),
      spend_band = COALESCE(EXCLUDED.spend_band, leads.spend_band),
      monthly_savings_usd = EXCLUDED.monthly_savings_usd,
      models = EXCLUDED.models,
      report_id = COALESCE(EXCLUDED.report_id, leads.report_id),
      updated_at = now()`;
}

export interface Deps {
  allowHit: typeof allowHit;
  saveLead: typeof saveLead;
  emailReport: (reportId: string, to: string) => Promise<boolean>;
}

const real: Deps = { allowHit, saveLead, emailReport };

/**
 * Validate, rate-limit and store one lead. A repeat of the same email and intent updates the row
 * and looks identical to the visitor, so the form cannot be used to find out who has signed up.
 * With the database down the submission is refused: nothing is promised that was not saved.
 * A failed email never fails the request; `emailed` tells the page which message to show.
 */
export async function submitLead(raw: unknown, ip: string, deps: Deps = real): Promise<{ emailed: boolean }> {
  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) throw new LeadError("Check the details and try again. The email address must be valid.", 400);
  const lead = parsed.data;
  if (lead.website) return { emailed: false };

  const unavailable = new LeadError("We couldn’t save that right now. Please try again later.", 503);
  let allowed: boolean;
  try {
    allowed = await deps.allowHit(ipKey("leads", ip), LEAD_PER_IP_LIMIT, LEAD_WINDOW_SECONDS);
  } catch {
    throw unavailable;
  }
  if (!allowed) throw new LeadError("Too many submissions from this connection. Please try again in an hour.", 429);
  try {
    await deps.saveLead(lead);
  } catch {
    throw unavailable;
  }
  return { emailed: lead.reportId ? await deps.emailReport(lead.reportId, lead.email) : false };
}
