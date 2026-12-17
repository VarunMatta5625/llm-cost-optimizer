/**
 * The visitor's IP, used only to key rate limits (as a hash). On Vercel the platform sets
 * `x-forwarded-for` to the real client address, so a visitor cannot choose it.
 */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}
