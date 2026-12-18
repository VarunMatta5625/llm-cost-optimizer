"use client";

import { useCallback, useRef } from "react";
import type { Line } from "@/lib/engine/line";

export interface ReportLink {
  id: string;
  url: string;
}

async function requestReport(lines: Line[]): Promise<ReportLink> {
  const response = await fetch("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lines }),
  });
  const body = (await response.json().catch(() => ({}))) as { id?: string; error?: string };
  if (!response.ok || !body.id) throw new Error(body.error || "We couldn’t create a link. Please try again.");
  return { id: body.id, url: `${window.location.origin}/r/${body.id}` };
}

/**
 * Returns a function that saves the report once and hands the same link to every caller
 * (the share button and the email form). A failed attempt is forgotten, so it can be retried.
 */
export function useReportLink(lines: Line[]): () => Promise<ReportLink> {
  const saved = useRef<{ key: string; link: Promise<ReportLink> } | null>(null);
  return useCallback(() => {
    const key = JSON.stringify(lines);
    if (saved.current?.key !== key) {
      const link = requestReport(lines);
      saved.current = { key, link };
      link.catch(() => {
        saved.current = null;
      });
    }
    return saved.current.link;
  }, [lines]);
}
