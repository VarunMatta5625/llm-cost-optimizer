import { catalog } from "@/lib/engine/catalog";
import type { LineResult } from "@/lib/engine/engine";
import { axisLabel, scatterPoints, usd, type ScatterPoint } from "@/lib/results-model";

const X0 = 70, X1 = 970, Y0 = 20, Y1 = 320;

/** Cost against benchmark score for one line, with the quality bar as a dashed line. */
export function Scatter({ r }: { r: LineResult }) {
  const pts = scatterPoints(r, catalog);
  if (pts.length === 0) return null;
  const bar = catalog.minScore[r.line.task][r.line.quality];
  const today = pts.find((p) => p.role === "Today");
  const rec = pts.find((p) => p.role === "Recommended");

  // Axes fit the data: whole decades of cost, scores in steps of 10 with room for the bar.
  const costs = pts.map((p) => p.cost);
  const lo = Math.floor(Math.log10(Math.min(...costs)));
  const hi = Math.max(lo + 1, Math.ceil(Math.log10(Math.max(...costs))));
  const scores = pts.map((p) => p.score).concat(bar);
  const sLo = Math.floor((Math.min(...scores) - 5) / 10) * 10;
  const sHi = Math.ceil((Math.max(...scores) + 5) / 10) * 10;
  const X = (c: number) => X0 + ((Math.log10(c) - lo) / (hi - lo)) * (X1 - X0);
  const Y = (s: number) => Y1 - ((s - sLo) / (sHi - sLo)) * (Y1 - Y0);
  const xTicks = Array.from({ length: hi - lo + 1 }, (_, k) => 10 ** (lo + k));
  const yTicks = Array.from({ length: (sHi - sLo) / 10 + 1 }, (_, k) => sLo + k * 10);

  // Labels sit beside their point; one that would collide with another is nudged down.
  const placed: { y: number; x: number }[] = [];
  const labels = [...pts].sort((a, b) => Y(a.score) - Y(b.score)).map((p) => {
    const cx = X(p.cost), cy = Y(p.score);
    const left = cx > 700;
    let ty = cy - 10;
    while (placed.some((q) => Math.abs(q.y - ty) < 15 && Math.abs(q.x - cx) < 260)) ty += 16;
    placed.push({ y: ty, x: cx });
    return { p, cx, cy, tx: cx + (left ? -12 : 12), ty, anchor: left ? "end" : "start" } as const;
  });

  let arrow = "", head = "";
  if (today && rec) {
    const ax = X(today.cost), ay = Y(today.score), bx = X(rec.cost), by = Y(rec.score);
    const ang = Math.atan2(by - ay, bx - ax);
    if (Math.hypot(bx - ax, by - ay) > 30) {
      const f = (n: number) => n.toFixed(1);
      const ex = bx - 11 * Math.cos(ang), ey = by - 11 * Math.sin(ang);
      arrow = `M${f(ax + 10 * Math.cos(ang))} ${f(ay + 10 * Math.sin(ang))} L${f(ex)} ${f(ey)}`;
      head = `M${f(bx - 8 * Math.cos(ang))} ${f(by - 8 * Math.sin(ang))} L${f(ex - 9 * Math.cos(ang - 0.45))} ${f(ey - 9 * Math.sin(ang - 0.45))} L${f(ex - 9 * Math.cos(ang + 0.45))} ${f(ey - 9 * Math.sin(ang + 0.45))} Z`;
    }
  }
  const aria = pts.map((p) => `${p.role} ${p.name} at ${usd(p.cost)}, score ${p.score}`).join(". ") + `. Quality bar ${bar}.`;
  const dot = (p: ScatterPoint) =>
    p.role === "Today" ? { r: 7, style: { fill: "var(--panel)", stroke: "var(--fg)", strokeWidth: 2 } }
    : p.role === "Recommended" ? { r: 7, style: { fill: "var(--good)" } }
    : { r: 4, style: { fill: "var(--muted)" } };

  return (
    <div className="overflow-x-auto">
      <svg viewBox="0 0 1000 360" role="img" aria-label={aria} className="h-auto w-full min-w-[560px]" style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}>
        <rect x={X0} y={Y0} width={X1 - X0} height={Y(bar) - Y0} fill="var(--good)" opacity="0.08" />
        {yTicks.map((v) => <g key={v}><line x1={X0} x2={X1} y1={Y(v)} y2={Y(v)} stroke="var(--line)" /><text x="60" y={Y(v) + 4} textAnchor="end" fontSize="12" fill="var(--faint)">{v}</text></g>)}
        {xTicks.map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={Y0} y2={Y1} stroke="var(--line)" /><text x={X(v)} y="340" textAnchor="middle" fontSize="12" fill="var(--faint)">{axisLabel(v)}</text></g>)}
        <line x1={X0} x2={X1} y1={Y(bar)} y2={Y(bar)} stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x={X1 - 10} y={Y(bar) - 6} textAnchor="end" fontSize="12" fill="var(--muted)">{`Quality bar: ${bar}`}</text>
        <text x="520" y="358" textAnchor="middle" fontSize="12" fill="var(--muted)">Monthly cost after discounts (log scale) against benchmark score</text>
        {arrow && <><path d={arrow} fill="none" stroke="var(--fg)" strokeWidth="1.5" /><path d={head} fill="var(--fg)" /></>}
        {labels.map(({ p, cx, cy, tx, ty, anchor }) => {
          const d = dot(p), main = p.role !== "Other option";
          return <g key={p.role + p.name}><circle cx={cx} cy={cy} r={d.r} style={d.style} /><text x={tx} y={ty} textAnchor={anchor} fontSize={main ? 13 : 12} fontWeight={main ? 500 : 400} fill={main ? "var(--fg)" : "var(--muted)"}>{(p.role === "Today" ? "Today: " : p.role === "Recommended" ? "Recommended: " : "") + p.name}</text></g>;
        })}
      </svg>
    </div>
  );
}
