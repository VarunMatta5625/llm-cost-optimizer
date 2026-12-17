"use client";

import { useSyncExternalStore } from "react";
import { draftsSchema, type Draft } from "./workload";

const KEY = "meterline.workload.v1";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Draft[] } | null = null;

/** Saved state is untrusted, so it is validated on every read. */
function read(): Draft[] {
  const raw = window.localStorage.getItem(KEY);
  if (cache && cache.raw === raw) return cache.value;
  let value: Draft[] = [];
  if (raw) {
    try {
      const parsed = draftsSchema.safeParse(JSON.parse(raw));
      if (parsed.success) value = parsed.data;
    } catch {
      /* corrupt saved state: start empty */
    }
  }
  cache = { raw, value };
  return value;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Saved lines, or null until the browser copy has been read. */
export function useDrafts(): Draft[] | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function saveDrafts(next: Draft[]): void {
  window.localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function updateDrafts(change: (current: Draft[]) => Draft[]): void {
  saveDrafts(change(read()));
}
