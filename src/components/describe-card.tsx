"use client";

import { useEffect, useRef, useState } from "react";
import { catalog } from "@/lib/engine/catalog";
import type { IntakeLine } from "@/lib/intake/parse";
import { loadGsap, prefersReducedMotion } from "@/lib/motion";
import { draftsFromIntake } from "@/lib/workload";
import { saveDrafts } from "@/lib/workload-store";
import { DescribeForm, type Filling } from "./describe-form";
import { DotMark } from "./dot-mark";
import { MAX_INTAKE_CHARS } from "@/lib/limits";

export function DescribeCard({ aiEnabled }: { aiEnabled: boolean }) {
  const [mode, setMode] = useState<"describe" | "form">("describe");
  const [text, setText] = useState("");
  const over = text.length > MAX_INTAKE_CHARS;
  const empty = text.trim().length === 0;
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [filling, setFilling] = useState<Filling | null>(null);
  // Bumped when an estimate starts, so the form panel slides in even if it was already open.
  const [slideRun, setSlideRun] = useState(0);
  const formPanel = useRef<HTMLDivElement>(null);
  const blocked = !aiEnabled || empty || over || busy;

  useEffect(() => {
    if (slideRun === 0 || prefersReducedMotion()) return;
    let tween: { kill: () => void } | undefined;
    loadGsap().then((gsap) => {
      if (formPanel.current) {
        tween = gsap.fromTo(formPanel.current, { x: 56, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out", clearProps: "transform,opacity,visibility" });
      }
    });
    return () => tween?.kill();
  }, [slideRun]);

  async function estimate() {
    setBusy(true);
    setFailure(null);
    // Go straight to the form: it shows a placeholder while the model reads, then fills in.
    setMode("form");
    setReading(true);
    setSlideRun((n) => n + 1);
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: text }),
      });
      const body: { lines?: IntakeLine[]; error?: string } = await response.json().catch(() => ({}));
      if (!response.ok || !body.lines) throw new Error(body.error ?? "AI intake failed.");
      const drafts = draftsFromIntake(body.lines, catalog);
      // The real values are saved now; the fill below only animates what is displayed.
      saveDrafts(drafts);
      setReading(false);
      if (!prefersReducedMotion()) setFilling({ run: Date.now(), drafts });
    } catch (error) {
      // Any failure, including a dropped connection, brings the visitor back with the form on offer.
      setFailure(error instanceof Error && error.message ? error.message : "AI intake failed.");
      setReading(false);
      setMode("describe");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-label="Describe your workload"
      className="flex flex-col gap-4 rounded-[20px] border border-line bg-panel p-5"
    >
      <div
        role="tablist"
        aria-label="Input method"
        className="flex gap-1 self-start rounded-xl bg-panel-2 p-1"
      >
        {(
          [
            ["describe", "Describe in English"],
            ["form", "Fill in a form"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={`min-h-10 rounded-[9px] px-3.5 text-sm ${
              mode === id
                ? "bg-panel font-medium shadow-[0_0_0_1px_var(--line)]"
                : "text-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "form" && (
        <div ref={formPanel}>
          <DescribeForm reading={reading} filling={filling} onFilled={() => setFilling(null)} />
        </div>
      )}

      <div className={`flex-col gap-3 ${mode === "describe" ? "flex" : "hidden"}`}>
        <label htmlFor="desc" className="text-[13px] text-muted">
          One sentence per job is enough. Rough numbers are fine; anything we guess is marked
          “inferred” for you to check.
        </label>
        <textarea
          id="desc"
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-invalid={over}
          aria-describedby="desc-count"
          placeholder="e.g. A support chatbot on Claude Sonnet 5.5, about 500k conversations a month, ~1,500 tokens in, ~300 out."
          className={`w-full resize-y rounded-xl border bg-transparent px-4 py-3.5 text-base leading-relaxed text-fg ${
            over ? "border-bad" : "border-line"
          }`}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            id="desc-count"
            className={`font-mono text-[13px] ${over ? "text-bad" : "text-faint"}`}
          >
            {text.length.toLocaleString("en-US")} / {MAX_INTAKE_CHARS.toLocaleString("en-US")}{" "}
            characters
          </span>
          <button
            type="button"
            disabled={blocked}
            onClick={estimate}
            className="inline-flex min-h-11 items-center rounded-xl bg-pri px-[18px] font-medium text-pri-fg disabled:cursor-not-allowed disabled:bg-panel-2 disabled:text-faint"
          >
            {busy ? "Reading your description…" : "Estimate savings"}
          </button>
        </div>

        {!aiEnabled && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-4 rounded-[14px] border border-line bg-bad-bg px-4 py-3.5"
          >
            <DotMark />
            <div className="min-w-0 flex-1 basis-80">
              <div className="font-semibold">AI intake is off right now.</div>
              <div className="text-sm text-muted">
                The form gives the same result. Your numbers are priced by the same code either
                way.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMode("form")}
              className="inline-flex min-h-11 items-center rounded-[10px] bg-pri px-4 text-sm font-medium text-pri-fg"
            >
              Use the form
            </button>
          </div>
        )}
        {failure && (
          <div role="alert" className="flex flex-wrap items-center gap-4 rounded-[14px] border border-line bg-bad-bg px-4 py-3.5">
            <div className="min-w-0 flex-1 basis-80">
              <div className="font-semibold">We couldn’t read that.</div>
              <div className="text-sm text-muted">{failure} Nothing was calculated.</div>
            </div>
            <button
              type="button"
              onClick={() => setMode("form")}
              className="inline-flex min-h-11 items-center rounded-[10px] bg-pri px-4 text-sm font-medium text-pri-fg"
            >
              Use the form
            </button>
          </div>
        )}
        {over && (
          <p role="alert" className="text-sm text-bad">
            Your description is {(text.length - MAX_INTAKE_CHARS).toLocaleString("en-US")}{" "}
            characters over the {MAX_INTAKE_CHARS.toLocaleString("en-US")} limit. Shorten it, or
            put some jobs in the form instead.
          </p>
        )}
      </div>
    </section>
  );
}
