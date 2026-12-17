"use client";

import Link from "next/link";
import { useState } from "react";
import { LineEditor } from "./line-editor";
import { MAX_LINES, newDraft, lineName } from "@/lib/workload";
import { updateDrafts, useDrafts } from "@/lib/workload-store";

export function DescribeForm() {
  const drafts = useDrafts();
  const [blank] = useState(newDraft);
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
