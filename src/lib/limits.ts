/** Longest plain-English description accepted. */
export const MAX_INTAKE_CHARS = 2_000;
/** Most the model may write back. Also what the worst-case cost reservation is based on. */
export const MAX_INTAKE_OUTPUT_TOKENS = 2_048;
/** The model must answer within this long, or the visitor falls back to the form. */
export const INTAKE_TIMEOUT_MS = 15_000;
/** Intake calls allowed per visitor per window. */
export const INTAKE_PER_IP_LIMIT = 5;
export const INTAKE_WINDOW_SECONDS = 3_600;
/** The most the LLM key may spend in a UTC day. An env var can lower this, never raise it. */
export const HARD_DAILY_CAP_USD = 5;
/** Lead form submissions allowed per visitor per window. */
export const LEAD_PER_IP_LIMIT = 5;
export const LEAD_WINDOW_SECONDS = 3_600;
