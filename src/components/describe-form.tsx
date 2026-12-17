"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LineEditor, type Fill } from "./line-editor";
import { loadGsap } from "@/lib/motion";
import { stepsFor, shownAfter } from "@/lib/fill";
import { MAX_LINES, newDraft, lineName, type Draft } from "@/lib/workload";
import { updateDrafts, useDrafts } from "@/lib/workload-store";

/** Lines AI intake has just saved, to be shown filling in. */
export interface Filling {
  run: number;
  drafts: Draft[];
}

/** Placeholder shown while the model reads the description. */
function ReadingSkeleton() {
  return (
    <div role="status" aria-label="Reading your description" className="flex flex-col gap-3.5 rounded-[14px] border border-line p-4">
      <div className="flex items-center gap-2 text-sm text-muted">
        <span className="inline-flex gap-1" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="wave size-[5px] rounded-full bg-fg" style={{ animationDelay: `${i * 0.12}s` }} />
          ))}
        </span>
        Reading your description…
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`flex flex-col gap-2 ${i === 0 ? "sm:col-span-2" : ""}`}>
            <div className="h-3 w-24 animate-pulse rounded bg-panel-2 motion-reduce:animate-none" />
            <div className="h-11 animate-pulse rounded-[10px] bg-panel-2 motion-reduce:animate-none" style={{ animationDelay: `${i * 0.08}s` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DescribeForm({ reading = false, filling = null, onFilled }: { reading?: boolean; filling?: Filling | null; onFilled?: () => void }) {
  const drafts = useDrafts();
  const [blank] = useState(newDraft);
  const [fill, setFill] = useState<Record<string, Fill> | null>(null);

  useEffect(() => {
    if (!filling) return;
    const steps = stepsFor(filling.drafts);
    let cancelled = false;
    let stop = () => {};
    loadGsap().then((gsap) => {
      if (cancelled) return;
      const progress = { n: 0 };
      setFill(shownAfter(steps, 0));
      const tween = gsap.to(progress, {
        n: steps.length,
        duration: steps.length * 0.075,
        ease: "none",
        onUpdate: () => setFill(shownAfter(steps, Math.floor(progress.n))),
        onComplete: () => {
          setFill(null);
          onFilled?.();
        },
      });
      stop = () => tween.kill();
    });
    return () => {
      cancelled = true;
      stop();
      setFill(null);
    };
    // Only a new run restarts the fill; `onFilled` changing between renders must not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filling?.run]);

  // From the first render of a fill the form shows empty fields, so the saved values never flash.
  const view = useMemo(() => fill ?? (filling ? shownAfter(stepsFor(filling.drafts), 0) : null), [fill, filling]);

  if (reading) return <ReadingSkeleton />;
  if (drafts === null) return <div className="min-h-[300px]" aria-busy="true" />;
  // A visitor who opens the form always has one line to type into.
  const lines = drafts.length > 0 ? drafts : [blank];

  return (
    <div className="flex flex-col gap-4">
      {lines.map((d, i) => (
        <div key={d.id} className="flex flex-col gap-3.5 rounded-[14px] border border-line p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold">{lineName(d, i)}</span>
            {lines.length > 1 && (
              <button
                type="button"
                aria-label={`Remove line ${i + 1}`}
                onClick={() => updateDrafts(() => lines.filter((x) => x.id !== d.id))}
                className="min-h-9 px-2.5 text-[13px] text-muted"
              >
                Remove
              </button>
            )}
          </div>
          <LineEditor
            draft={d}
            idPrefix={`f${i}`}
            showName
            fill={view?.[d.id]}
            onChange={(patch) =>
              updateDrafts(() => lines.map((x) => (x.id === d.id ? { ...x, ...patch } : x)))
            }
          />
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={lines.length >= MAX_LINES}
          onClick={() => updateDrafts(() => [...lines, newDraft()])}
          className="inline-flex min-h-11 items-center gap-2 px-3 text-sm disabled:opacity-50"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          Add another line
        </button>
        <div className="flex items-center gap-3.5">
          <span role="status" className="inline-flex items-center gap-1.5 text-[13px] text-faint">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
            Saved on this device
          </span>
          <Link
            href="/review"
            onClick={() => updateDrafts(() => lines)}
            className="inline-flex min-h-11 items-center rounded-xl bg-pri px-[18px] font-medium text-pri-fg no-underline"
          >
            Review and calculate
          </Link>
        </div>
      </div>
    </div>
  );
}
