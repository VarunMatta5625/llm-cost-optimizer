"use client";

import { useState } from "react";
import { catalog } from "@/lib/engine/catalog";
import type { Report } from "@/lib/engine/engine";
import { axisLabel, scatterPoints, usd, type ScatterPoint } from "@/lib/results-model";
import { SegTabs } from "../seg-tabs";

const X0 = 70, X1 = 970, Y0 = 20, Y1 = 320;

export function Scatter({ report, names, qualityInferred }: { report: Report; names: string[]; qualityInferred: boolean[] }) {
  const [i, setI] = useState(0);
  const r = report.lines[i];
  const pts = scatterPoints(r, catalog);
  const bar = catalog.minScore[r.line.task][r.line.quality];
  const today = pts.find((p) => p.role === "Today");
  const rec = pts.find((p) => p.role === "Recommended");

  // Axes fit the data: whole decades of cost, scores in steps of 10 with room for the bar.
  const costs = pts.map((p) => p.cost);
  const lo = Math.floor(Math.log10(Math.min(...costs, 1e9)));
  const hi = Math.max(lo + 1, Math.ceil(Math.log10(Math.max(...costs, 1))));
  const scores = pts.map((p) => p.score).concat(bar);
  const sLo = Math.floor((Math.min(...scores) - 5) / 10) * 10;
  const sHi = Math.ceil((Math.max(...scores) + 5) / 10) * 10;
  const X = (c: number) => X0 + ((Math.log10(Math.max(c, 1e-9)) - lo) / (hi - lo)) * (X1 - X0);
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
  const todayName = catalog.models[r.line.model].name;
  const aria = pts.length
    ? pts.map((p) => `${p.role} ${p.name} at ${usd(p.cost)}, score ${p.score}`).join(". ") + ". The table below lists every point."
    : "No scored models to plot for this line.";
  const dot = (p: ScatterPoint) => p.role === "Today" ? { r: 7, style: { fill: "var(--panel)", stroke: "var(--fg)", strokeWidth: 2 } } : p.role === "Recommended" ? { r: 7, style: { fill: "var(--good)" } } : { r: 4, style: { fill: "var(--muted)" } };
  const delta = today && rec && r.plan.kind !== "keep" ? rec.score - today.score : null;

  return (
    <section aria-labelledby="h-sc" className="flex flex-col gap-[18px] rounded-[20px] border border-line bg-panel p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="h-sc" className="text-xl font-semibold">Cost against quality, per line</h2>
          <p className="mt-1 text-sm text-muted">One general benchmark, not a test on your task. Test before switching.</p>
        </div>
        <SegTabs label="Workload line" value={i} onChange={setI} options={names.map((n, k) => ({ id: k, label: n }))} />
      </div>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line bg-line lg:grid-cols-4">
        {[
          ["Cost today", usd(r.current), todayName],
          ["Recommended cost", usd(r.plan.cost.final), rec?.name ?? "—"],
          ["Benchmark-point change", delta === null ? "No change" : `${delta > 0 ? "+" : delta < 0 ? "−" : "±"}${Math.abs(delta)} points`, delta === null || !today || !rec ? "same model" : `${today.score} → ${rec.score}`],
        ].map(([label, value, sub]) => (
          <div key={label} className="bg-panel px-4 py-3.5"><div className="text-[13px] text-muted">{label}</div><div className="font-mono text-[22px] font-semibold">{value}</div><div className="text-xs text-faint">{sub}</div></div>
        ))}
        <div className="bg-panel px-4 py-3.5">
          <div className="text-[13px] text-muted">Quality bar</div>
          <div className="mt-1.5 flex items-center gap-2 text-[15px] font-medium"><span aria-hidden="true" className="size-2 rounded-full bg-good" />{r.line.quality === "frontier" ? "Frontier" : r.line.quality === "good" ? "Good enough" : "Cheapest"}: {bar}</div>
          <div className="text-xs text-faint">{qualityInferred[i] ? "bar inferred" : "bar stated"}</div>
        </div>
      </div>
      <div aria-hidden="true" className="flex flex-wrap gap-x-[18px] gap-y-1.5 text-[13px] text-muted">
        <span className="inline-flex items-center gap-1.5"><svg width="12" height="12"><circle cx="6" cy="6" r="4.5" fill="none" stroke="var(--fg)" strokeWidth="1.5" /></svg>Today</span>
        <span className="inline-flex items-center gap-1.5"><svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="var(--good)" /></svg>Recommended</span>
        <span className="inline-flex items-center gap-1.5"><svg width="12" height="12"><circle cx="6" cy="6" r="3" fill="var(--muted)" /></svg>Other top options</span>
        <span className="inline-flex items-center gap-1.5"><svg width="18" height="12"><line x1="0" y1="6" x2="18" y2="6" stroke="var(--muted)" strokeDasharray="4 3" strokeWidth="1.5" /></svg>Your quality bar</span>
      </div>
      <svg viewBox="0 0 1000 380" role="img" aria-label={aria} className="h-auto w-full min-w-[640px]" style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}>
        <rect x={X0} y={Y0} width={X1 - X0} height={Y(bar) - Y0} fill="var(--good)" opacity="0.08" />
        <text x="80" y="40" fontSize="13" fill="var(--good)">Meets your bar</text>
        {yTicks.map((v) => <g key={v}><line x1={X0} x2={X1} y1={Y(v)} y2={Y(v)} stroke="var(--line)" /><text x="60" y={Y(v) + 4} textAnchor="end" fontSize="12" fill="var(--faint)">{v}</text></g>)}
        {xTicks.map((v) => <g key={v}><line x1={X(v)} x2={X(v)} y1={Y0} y2={Y1} stroke="var(--line)" /><text x={X(v)} y="340" textAnchor="middle" fontSize="12" fill="var(--faint)">{axisLabel(v)}</text></g>)}
        <line x1={X0} x2={X1} y1={Y(bar)} y2={Y(bar)} stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x={X1 - 10} y={Y(bar) - 6} textAnchor="end" fontSize="12" fill="var(--muted)">{`${r.line.quality === "frontier" ? "Frontier" : r.line.quality === "good" ? "Good-enough" : "Cheapest"} bar for ${r.line.task}: ${bar}`}</text>
        <text x="520" y="372" textAnchor="middle" fontSize="12" fill="var(--muted)">Monthly cost after discounts (log scale)</text>
        <text x="16" y="170" transform="rotate(-90 16 170)" textAnchor="middle" fontSize="12" fill="var(--muted)">Benchmark score</text>
        {arrow && <><path d={arrow} fill="none" stroke="var(--fg)" strokeWidth="1.5" /><path d={head} fill="var(--fg)" /></>}
        {labels.map(({ p, cx, cy, tx, ty, anchor }) => {
          const d = dot(p), main = p.role !== "Other option";
          return <g key={p.role + p.name}><circle cx={cx} cy={cy} r={d.r} style={d.style} /><text x={tx} y={ty} textAnchor={anchor} fontSize={main ? 13 : 12} fontWeight={main ? 500 : 400} fill={main ? "var(--fg)" : "var(--muted)"}>{(p.role === "Today" ? "Today: " : p.role === "Recommended" ? "Recommended: " : "") + p.name}</text></g>;
        })}
      </svg>
      <p className="text-xs text-faint">Models without a benchmark score are never plotted or recommended. Points are after caching and batch for this line.</p>
      <details>
        <summary className="text-sm text-muted">Show the plotted values as a table</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-muted"><th scope="col" className="p-3">Model</th><th scope="col" className="p-3">Role</th><th scope="col" className="p-3 text-right">Cost / mo</th><th scope="col" className="p-3 text-right">Score</th></tr></thead>
            <tbody>{pts.map((p) => <tr key={p.role + p.name} className="border-t border-line"><th scope="row" className="p-3 text-left font-medium">{p.name}</th><td className="p-3">{p.role}</td><td className="p-3 text-right font-mono">{usd(p.cost)}</td><td className="p-3 text-right font-mono">{p.score}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
