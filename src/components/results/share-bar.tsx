"use client";

import { useState } from "react";
import { usd, type QuietReason } from "@/lib/results-model";
import type { ReportLink } from "./use-report";

const button = "inline-flex min-h-11 items-center rounded-[10px] border border-line bg-panel px-4 text-sm font-medium no-underline disabled:opacity-60";

/** Turns the estimate into a public link. Nothing is stored until the visitor presses the button. */
export function ShareBar({ savings, quiet, createLink }: { savings: number; quiet: QuietReason | null; createLink: () => Promise<ReportLink> }) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function create() {
    setBusy(true);
    setMessage("");
    try {
      setUrl((await createLink()).url);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We couldn’t create a link. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copied.");
    } catch {
      setMessage("Copy the link from the box.");
    }
  }

  const post = !quiet
    ? `We could save about ${usd(savings)} a month on LLM APIs. Check yours:`
    : quiet === "efficient"
      ? "Our LLM setup is already close to the cheapest that meets our quality bar. Check yours:"
      : "We checked our LLM bill and found little to save. Check yours:";

  return (
    <div className="flex flex-col gap-2">
      {url ? (
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="share-url">Link to this report</label>
          <input id="share-url" readOnly value={url} onFocus={(e) => e.target.select()} className="min-h-11 min-w-0 flex-1 basis-64 rounded-[10px] border border-line bg-bg px-3 font-mono text-[13px]" />
          <button type="button" onClick={copy} className={button}>Copy link</button>
          <a className={button} href={`https://x.com/intent/post?text=${encodeURIComponent(post)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">Post on X</a>
          <a className={button} href={url} target="_blank" rel="noopener noreferrer">Open</a>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" onClick={create} disabled={busy} className={button}>
            {busy ? "Creating link…" : "Share this report"}
          </button>
          <p className="text-xs text-faint">Makes a public page with your models, volumes and savings. No email, company or line names.</p>
        </div>
      )}
      <p role="status" className="text-sm text-muted empty:hidden">{message}</p>
    </div>
  );
}
