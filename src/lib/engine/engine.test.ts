import { describe, expect, it } from "vitest";
import { catalog, QUALITIES, TASKS } from "./catalog";
import {
  analyse,
  analyseLine,
  COMMITTED_DISCOUNT,
  monthlyCost,
  routingPlan,
} from "./engine";
import { parseLine, type Line } from "./line";

const BASE: Line = {
  model: "claude-sonnet-5-5",
  requests: 100_000,
  inputTokens: 10_000,
  outputTokens: 1_000,
  task: "chat",
  quality: "frontier",
  repeatShare: 0,
  delayShare: 0,
  usesCaching: false,
  usesBatch: false,
};

const sonnet = (changes: Partial<Line> = {}, requests = 100_000) =>
  monthlyCost(catalog.models["claude-sonnet-5-5"], { ...BASE, ...changes }, requests);

describe("cost engine", () => {
  it("prices a request at list price", () => {
    // 10k in at $2 plus 1k out at $10 is $0.03 a request
    expect(sonnet().final).toBeCloseTo(3_000);
  });

  it("caching uses cache read and write prices", () => {
    // 8k prefix at 90% x $0.10 + 10% x $2.50 = $0.34 per 1M instead of $2
    expect(sonnet({ repeatShare: 0.8 }).cached).toBeCloseTo(3_000 - 800 * (2 - 0.34));
  });

  it("does not cache below the minimum prefix or traffic", () => {
    const short = sonnet({ inputTokens: 500, repeatShare: 0.8 });
    expect(short.cached).toBe(short.listPrice);
    const quiet = sonnet({ repeatShare: 0.8 }, 100);
    expect(quiet.cached).toBe(quiet.listPrice);
  });

  it("batches only the delayable share", () => {
    expect(sonnet({ delayShare: 0.5 }).final).toBeCloseTo(3_000 * 0.75);
  });

  it("does not stack Groq batch with caching", () => {
    const model = catalog.models["openai/gpt-oss-120b"];
    const line = { ...BASE, repeatShare: 1, delayShare: 1 };
    const cost = monthlyCost(model, line, line.requests);
    expect(cost.final).toBeCloseTo(Math.min(cost.cached, cost.listPrice * 0.5));
  });

  it("uses long-context rates above the threshold", () => {
    const cost = monthlyCost(
      catalog.models["claude-haiku-5-5"],
      { ...BASE, inputTokens: 200_000, outputTokens: 0 },
      1,
    );
    expect(cost.listPrice).toBeCloseTo((200_000 * 0.5) / 1e6);
  });
});

describe("levers", () => {
  it("never double-counts: levers sum to the saving and none is negative", () => {
    const line: Line = {
      ...BASE,
      model: "gpt-6.3-astra",
      quality: "good",
      repeatShare: 0.8,
      delayShare: 0.5,
    };
    const result = analyseLine(line, catalog);
    const total = Object.values(result.levers).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(result.savings);
    expect(Math.min(...Object.values(result.levers))).toBeGreaterThanOrEqual(0);
    expect(Math.min(result.levers.downgrade, result.levers.routing)).toBe(0);
    // caching is measured on the recommended model, not the one being replaced
    const old = monthlyCost(catalog.models[line.model], line, line.requests);
    expect(result.levers.caching).toBeLessThan(old.listPrice - old.cached);
  });

  it("prices today's bill with only the levers already in use", () => {
    const line: Line = { ...BASE, quality: "good", repeatShare: 0.8, delayShare: 0.5 };
    const none = analyseLine(line, catalog);
    const both = analyseLine({ ...line, usesCaching: true, usesBatch: true }, catalog);
    expect(none.current).toBeCloseTo(3_000); // list price
    expect(both.current).toBeLessThan(none.current);
    // same final cost, so already-in-use levers shrink the saving, never the end state
    expect(both.plan.cost.final).toBeCloseTo(none.plan.cost.final);
    expect(both.savings).toBeCloseTo(both.current - both.plan.cost.final);
    expect(both.levers.caching).toBeCloseTo(0);
    expect(both.levers.batch).toBeCloseTo(0);
  });

  it("keeps levers non-negative and summing to the saving whatever is ticked", () => {
    for (const usesCaching of [false, true]) {
      for (const usesBatch of [false, true]) {
        const line: Line = {
          ...BASE,
          model: "gpt-6.3-astra",
          quality: "good",
          repeatShare: 0.7,
          delayShare: 0.4,
          usesCaching,
          usesBatch,
        };
        const r = analyseLine(line, catalog);
        const values = Object.values(r.levers);
        expect(values.reduce((a, b) => a + b, 0)).toBeCloseTo(r.savings);
        expect(Math.min(...values)).toBeGreaterThanOrEqual(-1e-9);
      }
    }
  });

  it("picks a model that is cheaper only once its own caching applies", () => {
    const line: Line = { ...BASE, model: "gemini-4-hydrogen", task: "code", requests: 200_000, inputTokens: 3_000, outputTokens: 300, repeatShare: 0.7 };
    const r = analyseLine(line, catalog);
    expect(r.plan.parts[0][0]).not.toBe(line.model);
    expect(r.savings).toBeGreaterThan(0);
    expect(r.levers.downgrade).toBe(0);
    expect(r.levers.caching).toBeCloseTo(r.savings);
  });

  it("keeps levers sound across every model, task and quality bar", () => {
    for (const model of Object.keys(catalog.models)) {
      for (const task of TASKS) {
        for (const quality of QUALITIES) {
          const r = analyseLine({ ...BASE, model, task, quality, requests: 200_000, inputTokens: 3_000, outputTokens: 300, repeatShare: 0.7, delayShare: 0.3 }, catalog);
          const values = Object.values(r.levers);
          const at = `${model} ${task} ${quality}`;
          expect(Math.min(...values), at).toBeGreaterThanOrEqual(-1e-9);
          expect(values.reduce((a, b) => a + b, 0), at).toBeCloseTo(r.savings);
          // nothing eligible may be cheaper than what is recommended
          for (const p of r.top) expect(r.plan.cost.final, at).toBeLessThanOrEqual(p.cost.final + 1e-9);
        }
      }
    }
  });

  it("applies the committed discount to what is left, outside the totals", () => {
    const report = analyse([BASE], catalog);
    expect(report.committedExtra).toBeCloseTo(report.optimised * COMMITTED_DISCOUNT);
    expect(report.savings).toBeCloseTo(report.current - report.optimised);
  });
});

describe("quality bars", () => {
  it("keeps frontier lines on frontier models and never routes them", () => {
    const result = analyseLine(BASE, catalog);
    for (const [id] of result.plan.parts) {
      expect(catalog.models[id].score).toBeGreaterThanOrEqual(50);
    }
    expect(routingPlan(BASE, catalog)).toBeNull();
  });

  it("admits when the current model is below the bar", () => {
    const result = analyseLine({ ...BASE, model: "claude-haiku-5-5" }, catalog);
    expect(result.plan.kind).toBe("keep");
    expect(result.reason).toContain("below the frontier bar");
  });

  it("reports zero savings when already on the cheapest eligible setup", () => {
    const line: Line = {
      ...BASE,
      model: "ministral-3-3b",
      task: "classification",
      quality: "cheapest",
      inputTokens: 200,
      outputTokens: 10,
    };
    const result = analyseLine(line, catalog);
    expect(result.plan.kind).toBe("keep");
    expect(result.savings).toBe(0);
  });

  it("never recommends, routes to or lists an unscored model", () => {
    const unscored = new Set(
      Object.values(catalog.models).filter((m) => m.score === null).map((m) => m.id),
    );
    expect(unscored.size).toBeGreaterThan(0);
    for (const task of TASKS) {
      for (const quality of QUALITIES) {
        const line: Line = {
          ...BASE,
          model: "claude-opus-5-5",
          task,
          quality,
          requests: 200_000,
          inputTokens: 800,
          outputTokens: 50,
        };
        const result = analyseLine(line, catalog);
        const plans = [result.plan, ...result.top, routingPlan(line, catalog)];
        for (const plan of plans) {
          for (const [id] of plan?.parts ?? []) expect(unscored.has(id)).toBe(false);
        }
      }
    }
  });
});

describe("line validation", () => {
  it("rejects values outside bounds, unknown models and wrong types", () => {
    expect(() => parseLine({ ...BASE, requests: 0 }, catalog)).toThrow();
    expect(() => parseLine({ ...BASE, repeatShare: 1.5 }, catalog)).toThrow();
    expect(() => parseLine({ ...BASE, model: "gpt-9" }, catalog)).toThrow(/unknown model/);
    expect(() => parseLine({ ...BASE, task: "poetry" }, catalog)).toThrow();
    expect(() => parseLine({ ...BASE, requests: "100" }, catalog)).toThrow();
    expect(parseLine(BASE, catalog)).toEqual(BASE);
  });
});

describe("parity with the Python prototype", () => {
  // Figures printed by `python3 poc/optimizer.py --demo` on the same data files.
  it("matches the prototype on the demo workload", () => {
    const lines: Line[] = [
      {
        model: "gpt-6.3-astra", requests: 40_000, inputTokens: 4_000, outputTokens: 400,
        task: "chat", quality: "good", repeatShare: 0.75, delayShare: 0,
        usesCaching: false, usesBatch: false,
      },
      {
        model: "claude-opus-5-5", requests: 200_000, inputTokens: 1_200, outputTokens: 50,
        task: "classification", quality: "good", repeatShare: 0.6, delayShare: 1,
        usesCaching: false, usesBatch: false,
      },
    ];
    const report = analyse(lines, catalog);
    expect(report.current).toBeCloseTo(3_080, 6);
    expect(report.optimised).toBeCloseTo(22.686, 6);
    expect(report.levers.downgrade).toBeCloseTo(3_027.8, 6);
    expect(report.levers.caching).toBeCloseTo(21.408, 6);
    expect(report.levers.batch).toBeCloseTo(8.106, 6);
    expect(report.committedExtra).toBeCloseTo(4.5372, 6);
  });
});
