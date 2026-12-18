/**
 * The public address, for links that leave the page (emails, preview images). Taken from the
 * environment, never from a request header, so a visitor cannot choose where a link points.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const REPO_URL = "https://github.com/VarunMatta5625/llm-cost-optimizer";
