"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { catalog } from "@/lib/engine/catalog";
import { LineEditor, type Fill } from "./line-editor";
import { tween } from "@/lib/motion";
import { stepsFor, shownAfter } from "@/lib/fill";
import { MAX_LINES, newDraft, lineName, validateDraft, type Draft } from "@/lib/workload";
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
  const router = useRouter();
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    if (!filling) return;
    const steps = stepsFor(filling.drafts);
    // Until the first step lands, `view` below already shows the empty fields.
    let shown = 0;
    const stop = tween({
      duration: steps.length * 75,
      onUpdate: (p) => {
        const n = Math.floor(p * steps.length);
        if (n === shown) return;
        shown = n;
        setFill(shownAfter(steps, n));
      },
      onDone: () => {
        setFill(null);
        onFilled?.();
      },
    });
    return () => {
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
  const checks = lines.map((d) => validateDraft(d, catalog));
  const badFields = checks.reduce((n, c) => n + Object.keys(c.errors).length, 0);
  // Values the visitor typed need no second look. Only lines with guesses go through Review.
  const guessed = lines.some((d) => !d.confirmed && d.inferred.length > 0);

  function next() {
    if (badFields > 0) {
      setShowErrors(true);
      return;
    }
    updateDrafts(() => lines);
    router.push(guessed ? "/review" : "/results");
  }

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
            errors={showErrors ? checks[i].errors : {}}
            showName
            fill={view?.[d.id]}
            onChange={(patch) =>
              updateDrafts(() => lines.map((x) => (x.id === d.id ? { ...x, ...patch } : x)))
            }
          />
        </div>
      ))}
      {showErrors && badFields > 0 && (
        <p role="alert" className="text-sm text-bad">
          {badFields === 1 ? "1 field needs" : `${badFields} fields need`} fixing before we can calculate.
        </p>
      )}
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
          <button
            type="button"
            onClick={next}
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-xl bg-pri px-[18px] font-medium text-pri-fg"
          >
            {guessed ? "Review and calculate" : "Calculate savings"}
          </button>
        </div>
      </div>
    </div>
  );
}
