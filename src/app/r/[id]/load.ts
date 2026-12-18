import { cacheLife } from "next/cache";
import { getReport } from "@/lib/reports";

/** A report never changes once saved, so a popular link costs one database read per server. */
export async function loadReport(id: string) {
  "use cache";
  cacheLife("hours");
  return getReport(id);
}
