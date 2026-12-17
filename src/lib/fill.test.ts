import { describe, expect, it } from "vitest";
import { shownAfter, stepsFor } from "./fill";
import { newDraft, type Draft } from "./workload";

const draft = (over: Partial<Draft> = {}): Draft => ({
  ...newDraft(), model: "Claude Sonnet 5.5 · Anthropic", requests: "500000", inputTokens: "1500",
  outputTokens: "300", repeatPct: "70", waitPct: "0", inferred: ["repeatPct"], ...over,
});

describe("AI intake fill", () => {
  const drafts = [draft({ id: "a" }), draft({ id: "b", model: "GPT-6.2 Sol · OpenAI" })];
  const steps = stepsFor(drafts);

  it("starts every line empty, so saved values never show early", () => {
    const start = shownAfter(steps, 0);
    expect(Object.keys(start).sort()).toEqual(["a", "b"]);
    expect(start.a.values).toEqual({});
    expect(start.a.done.size).toBe(0);
  });

  it("reveals a value one word at a time, in order", () => {
    const first = steps.findIndex((s) => s.key === "model");
    expect(shownAfter(steps, first + 1).a.values.model).toBe("Claude");
    expect(shownAfter(steps, first + 3).a.values.model).toBe("Claude Sonnet 5.5");
  });

  it("marks a field done only when its last word has appeared", () => {
    const first = steps.findIndex((s) => s.key === "model");
    expect(shownAfter(steps, first + 4).a.done.has("model")).toBe(false);
    expect(shownAfter(steps, first + 5).a.done.has("model")).toBe(true);
  });

  it("ends with exactly the saved values, with task and quality last", () => {
    const end = shownAfter(steps, steps.length);
    expect(end.a.values).toEqual({ model: "Claude Sonnet 5.5 · Anthropic", requests: "500000", inputTokens: "1500", outputTokens: "300", repeatPct: "70", waitPct: "0" });
    expect(end.b.values.model).toBe("GPT-6.2 Sol · OpenAI");
    expect([...end.a.done].slice(-2)).toEqual(["task", "quality"]);
  });

  it("fills one line before starting the next", () => {
    const aLast = steps.map((s) => s.id).lastIndexOf("a");
    expect(steps.slice(0, aLast + 1).every((s) => s.id === "a")).toBe(true);
  });
});
