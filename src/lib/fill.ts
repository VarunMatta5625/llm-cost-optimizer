import type { Fill } from "@/components/line-editor";
import { FIELD_KEYS, type Draft, type FieldKey } from "./workload";

/** One word of one value. The fill reveals these in order, like text being generated. */
export interface Step {
  id: string;
  key: FieldKey | "task" | "quality";
  word: string;
  last: boolean;
}

export function stepsFor(drafts: Draft[]): Step[] {
  return drafts.flatMap((d) => [
    ...FIELD_KEYS.flatMap((key) => {
      const words = d[key].split(" ").filter(Boolean);
      return (words.length > 0 ? words : [""]).map((word, i, all): Step => ({ id: d.id, key, word, last: i === all.length - 1 }));
    }),
    { id: d.id, key: "task" as const, word: "", last: true },
    { id: d.id, key: "quality" as const, word: "", last: true },
  ]);
}

export function shownAfter(steps: Step[], count: number): Record<string, Fill> {
  const out: Record<string, Fill> = {};
  // Every line starts empty, even before its first word, so saved values never show early.
  for (const s of steps) out[s.id] ??= { values: {}, done: new Set() };
  for (const s of steps.slice(0, count)) {
    const fill = out[s.id];
    if (s.key !== "task" && s.key !== "quality") fill.values[s.key] = [fill.values[s.key], s.word].filter(Boolean).join(" ");
    if (s.last) (fill.done as Set<string>).add(s.key);
  }
  return out;
}
