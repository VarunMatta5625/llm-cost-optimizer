// Applies db/*.sql in order. Every file is idempotent (IF NOT EXISTS), so it is safe to re-run.
// Usage: npm run db:migrate   (reads DATABASE_URL from .env)
import { neon } from "@neondatabase/serverless";
import { readdirSync, readFileSync } from "node:fs";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const sql = neon(url);

for (const file of readdirSync("db").filter((f) => f.endsWith(".sql")).sort()) {
  const statements = readFileSync(`db/${file}`, "utf8")
    .split(/;\s*$/m)
    .map((s) => s.replace(/^\s*--.*$/gm, "").trim())
    .filter(Boolean);
  for (const s of statements) await sql.query(s);
  console.log(`applied ${file} (${statements.length} statements)`);
}
