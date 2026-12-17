"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { catalog } from "@/lib/engine/catalog";
import { formatChecked } from "./footer";
import { LineEditor } from "./line-editor";
import { SlideToCalculate, type SlideState } from "./slide-to-calculate";
import { updateDrafts, useDrafts } from "@/lib/workload-store";
import { draftMeta, lineName, newDraft, validateDraft, MAX_LINES, type Draft } from "@/lib/workload";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function ReviewClient() {
  const drafts = useDrafts();
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null | undefined>(undefined);
  const [showErrors, setShowErrors] = useState(false);
  const [slideState, setSlide] = useState<SlideState>("idle");

  const lines = drafts ?? [];
  // Until the visitor chooses, the first line is open.
  const open = openId === undefined ? (lines[0]?.id ?? null) : openId;
  const checks = lines.map((d) => validateDraft(d, catalog));
  const badFields = checks.reduce((n, c) => n + Object.keys(c.errors).length, 0);
  const firstBad = checks.findIndex((c) => Object.keys(c.errors).length > 0);
  const inferred = lines.reduce((n, d) => n + (d.confirmed ? 0 : d.inferred.length), 0);
  const confirmed = lines.filter((d) => d.confirmed).length;
  // A rejected slide stops being an error as soon as the problems are fixed.
  const slide: SlideState = slideState === "error" && badFields === 0 ? "idle" : slideState;

  const patch = (id: string, change: Partial<Draft>) =>
    updateDrafts((all) => all.map((d) => (d.id === id ? { ...d, ...change, confirmed: false } : d)));

  const confirm = (id: string) => {
    updateDrafts((all) => all.map((d) => (d.id === id ? { ...d, confirmed: true, inferred: [] } : d)));
    const next = lines[lines.findIndex((d) => d.id === id) + 1];
    setOpenId(next ? next.id : null);
  };

  const calculate = () => {
    if (lines.length === 0) return;
    if (badFields > 0) {
      setShowErrors(true);
      setSlide("error");
      if (firstBad >= 0) setOpenId(lines[firstBad].id);
      return;
    }
    setSlide("success");
    router.push("/results");
  };

  // J / K move between lines, A confirms the open line, E opens or closes it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input, textarea, select, [contenteditable]")) return;
      const at = lines.findIndex((d) => d.id === open);
      const key = e.key.toLowerCase();
      if (key === "j" || key === "k") {
        const next = lines[Math.min(lines.length - 1, Math.max(0, at + (key === "j" ? 1 : -1)))];
        if (next) setOpenId(next.id);
      } else if (key === "a" && at >= 0) confirm(lines[at].id);
      else if (key === "e" && lines[0]) setOpenId(at >= 0 ? null : lines[0].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (drafts === null) return <div className="min-h-[60vh]" aria-busy="true" />;

  const addLine = () => {
    const d = newDraft();
    updateDrafts((all) => [...all, d]);
    setOpenId(d.id);
  };

  return (
    <main className="mx-auto flex max-w-[960px] flex-col gap-5 px-4 pb-20 pt-10 sm:px-6 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[28px] font-semibold tracking-[-0.01em]">Check your workload lines</h1>
          <p className="max-w-[620px] text-muted">
            {lines.length === 0
              ? "Add the jobs your team runs, one line each."
              : inferred > 0
                ? `We read ${plural(lines.length, "job")} from your description. Fix anything that looks wrong; dashed fields are our guesses.`
                : "Check the numbers before we calculate."}
          </p>
        </div>
        <div className="flex gap-2 text-[13px]">
          {inferred > 0 && (
            <span className="rounded-full bg-warn/10 px-2.5 py-1 font-medium text-warn">{inferred} inferred</span>
          )}
          <span className="rounded-full bg-panel-2 px-2.5 py-1 text-muted">
            {confirmed} of {lines.length} confirmed
          </span>
        </div>
      </div>

      {showErrors && badFields > 0 && (
        <div role="alert" className="flex items-center gap-3 rounded-xl border border-line bg-bad-bg px-4 py-3 text-sm">
          <span aria-hidden="true" className="font-bold text-bad">✕</span>
          <span className="flex-1">
            <b className="font-semibold">
              {plural(badFields, "field")} on {lineName(lines[firstBad], firstBad)} {badFields === 1 ? "needs" : "need"} fixing
            </b>{" "}
            <span className="text-muted">before we can calculate.</span>
          </span>
          <button type="button" className="underline" onClick={() => setOpenId(lines[firstBad].id)}>
            Go to the first one
          </button>
        </div>
      )}

      <section aria-label="Workload lines" className="overflow-hidden rounded-[18px] border border-line bg-panel">
        {lines.length === 0 && (
          <div className="flex flex-col items-center gap-2.5 border-b border-line px-6 py-12 text-center">
            <span className="font-semibold">No workload lines yet</span>
            <span className="max-w-[420px] text-sm text-muted">
              Add at least one job with a model, a monthly request count and token sizes. Then you
              can calculate.
            </span>
          </div>
        )}
        {lines.map((d, i) => {
          const isOpen = d.id === open;
          const bad = Object.keys(checks[i].errors).length;
          const showBad = showErrors && bad > 0;
          const badge = showBad ? `${bad} to fix` : d.confirmed ? "Confirmed" : `${d.inferred.length} inferred`;
          const badgeClass = showBad
            ? "bg-bad-bg text-bad"
            : d.confirmed
              ? "bg-panel-2 text-muted"
              : "bg-warn/10 text-warn";
          return (
            <div key={d.id} className="border-b border-line">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`panel-${d.id}`}
                onClick={() => setOpenId(isOpen ? null : d.id)}
                className="flex w-full items-center gap-3.5 px-5 py-4 text-left"
              >
                <span aria-hidden="true" className={`w-[18px] text-center text-sm ${showBad ? "text-bad" : d.confirmed ? "text-good" : "text-faint"}`}>
                  {showBad ? "✕" : d.confirmed ? "✓" : "○"}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-medium">{lineName(d, i)}</span>
                  <span className="truncate font-mono text-[13px] text-muted">{draftMeta(d, catalog)}</span>
                </span>
                {(showBad || d.confirmed || d.inferred.length > 0) && (
                  <span className={`rounded-full px-[9px] py-[3px] text-[13px] font-medium ${badgeClass}`}>{badge}</span>
                )}
                <svg className={`flex-none ${isOpen ? "rotate-180" : ""}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              {isOpen && (
                <div id={`panel-${d.id}`} className="flex flex-col gap-[18px] px-5 pb-5 sm:pl-[50px]">
                  <LineEditor
                    draft={d}
                    idPrefix={`l${i}`}
                    errors={showErrors ? checks[i].errors : {}}
                    onChange={(change) => patch(d.id, change)}
                    showTicks
                    showName
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      className="min-h-11 px-3 text-sm text-muted"
                      onClick={() => updateDrafts((all) => all.filter((x) => x.id !== d.id))}
                    >
                      Remove line
                    </button>
                    <button
                      type="button"
                      onClick={() => confirm(d.id)}
                      className="inline-flex min-h-11 items-center gap-2.5 rounded-xl border border-line bg-panel-2 px-4 font-medium"
                    >
                      {d.confirmed ? "Confirmed" : "Looks right"}
                      <kbd aria-hidden="true" className="pointer-coarse:hidden rounded-md border border-line px-[7px] font-mono text-xs text-muted">A</kbd>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
          <button
            type="button"
            onClick={addLine}
            disabled={lines.length >= MAX_LINES}
            className="inline-flex min-h-11 items-center gap-2 px-3 text-sm disabled:opacity-50"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            Add a workload line
          </button>
          <div className="pointer-coarse:hidden flex items-center gap-1.5 text-[13px] text-faint">
            {[["J", ""], ["K", "Move"], ["A", "Confirm"], ["E", "Edit"]].map(([k, label]) => (
              <span key={k} className="flex items-center gap-1.5">
                <kbd className="rounded-md border border-line px-[7px] font-mono text-xs text-muted">{k}</kbd>
                {label && <span className="mr-2.5">{label}</span>}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="calc-h" className="flex flex-col gap-4 rounded-[18px] border border-line bg-panel p-5">
        <h2 id="calc-h" className="sr-only">Calculate</h2>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <b className="font-semibold">{plural(lines.length, "line")}</b>
          <span className={inferred > 0 ? "text-warn" : "text-muted"}>
            {lines.length === 0 ? "No values yet" : plural(inferred, "inferred value")}
          </span>
          <span className="text-muted">Prices checked {formatChecked(catalog.checked)}</span>
          <span className="flex-[1_1_280px] text-faint sm:text-right">Calculated by code. Nothing here is sent to an AI.</span>
        </div>
        <div className="flex items-center gap-4">
          <SlideToCalculate state={lines.length === 0 ? "disabled" : slide} onComplete={calculate} />
          <button
            type="button"
            onClick={calculate}
            disabled={lines.length === 0}
            className="inline-flex min-h-11 flex-none items-center rounded-[10px] border border-line px-3.5 text-sm disabled:opacity-50"
          >
            Calculate savings
          </button>
        </div>
        <p role="status" aria-live="polite" className={`text-[13px] ${slide === "error" ? "text-bad" : slide === "success" ? "text-good" : "text-faint"}`}>
          {lines.length === 0
            ? "There is nothing to calculate yet: add at least one workload line."
            : slide === "error"
              ? `Fix ${plural(badFields, "field")} first. The handle went back to the start.`
              : slide === "success"
                ? "Opening your results."
                : "Or press Enter on the handle, or use the Calculate savings button."}
        </p>
      </section>

      <p className="text-sm text-faint">
        <Link href="/" className="underline">Back to describe</Link>
      </p>
    </main>
  );
}
