import { describe, expect, it } from "vitest";
import { catalog } from "./engine/catalog";
import { analyse } from "./engine/engine";
import type { Line } from "./engine/line";
import { pointsText,
  alternativeNote,
  barStatus,
  quietReason,
  ctaBand,
  recommendedName,
  scatterPoints,
  selection,
  textSummary,
  topOptions,
  usd,
  spendRows,
  whyText,
} from "./results-model";

const line = (over: Partial<Line>): Line => ({
  model: "gpt-6.3-astra", requests: 1_200_000, inputTokens: 1_800, outputTokens: 350,
  task: "chat", quality: "good", repeatShare: 0.7, delayShare: 0,
  usesCaching: false, usesBatch: false, ...over,
});

const sample = analyse(
  [
    line({}),
    line({ model: "gpt-6.2-sol", requests: 300_000, inputTokens: 6_000, outputTokens: 800, task: "code", quality: "frontier", repeatShare: 0.5 }),
  ],
  catalog,
);

describe("formatting", () => {
  it("shows whole dollars, and cents only under $10", () => {
    expect(usd(41_237.4)).toBe("$41,237");
    expect(usd(8.847)).toBe("$8.85");
    expect(usd(-1_539)).toBe("−$1,539");
    expect(usd(0)).toBe("$0");
  });
});

describe("savings chart", () => {
  it("each row shows what is left, and the savings add up from today to the optimised total", () => {
    for (const index of [null, 0, 1]) {
      const sel = selection(sample, index);
      const rows = spendRows(sel);
      expect(rows[0].left).toBeCloseTo(sel.current);
      for (let i = 1; i < rows.length; i++) expect(rows[i].left).toBeLessThan(rows[i - 1].left);
      expect(rows.at(-1)!.left).toBeCloseTo(sel.optimised);
      expect(rows.reduce((total, r) => total + r.saved, 0)).toBeCloseTo(sel.saving);
    }
  });

  it("leaves out a lever that saved nothing", () => {
    const labels = spendRows(selection(sample, null)).map((r) => r.label);
    expect(labels).not.toContain("Routing");
    expect(labels).toEqual(expect.arrayContaining(["Today", "Model change"]));
    const text = textSummary(selection(sample, null));
    expect(text).not.toMatch(/routing/i);
    expect(text).not.toContain("$0 ");
    const already = analyse([line({ model: "claude-haiku-5-5", quality: "cheapest", repeatShare: 0, delayShare: 0 })], catalog);
    expect(spendRows(selection(already, null)).map((r) => r.label)).toEqual(["Today"]);
  });

  it("selection of all lines equals the report totals", () => {
    const sel = selection(sample, null);
    expect(sel.current).toBeCloseTo(sample.current);
    expect(sel.optimised).toBeCloseTo(sample.optimised);
    expect(sel.committed).toBeCloseTo(sample.committedExtra);
  });
});

describe("line explanations", () => {
  const [chat, code] = sample.lines;

  it("says what routing would have saved when a model switch won", () => {
    expect(chat.plan.kind).toBe("downgrade");
    expect(alternativeNote(chat, catalog)).toMatch(/^Routing instead would save \$[\d,]+: 60% of chat requests to /);
  });

  it("explains that frontier lines are never routed", () => {
    expect(code.plan.kind).toBe("keep");
    expect(alternativeNote(code, catalog)).toContain("Routing is never used on frontier lines.");
    expect(recommendedName(code, catalog)).toBe("GPT-6.2 Sol, with caching");
  });
});

describe("chart data", () => {
  it("never plots or lists an unscored model", () => {
    const unscored = new Set(Object.values(catalog.models).filter((m) => m.score === null).map((m) => m.name));
    for (const r of sample.lines) {
      for (const p of scatterPoints(r, catalog)) expect(unscored.has(p.name)).toBe(false);
      for (const o of topOptions(r, catalog)) expect(unscored.has(o.name)).toBe(false);
    }
  });

  it("marks the picked model in the top options", () => {
    const options = topOptions(sample.lines[0], catalog);
    expect(options.filter((o) => o.picked)).toHaveLength(1);
    expect(options[0].picked).toBe(true);
    expect(options[0].tradeOff).toMatch(/benchmark points (lower|higher)$/);
  });
});

describe("why text", () => {
  it("names the bar and the model that clears it, from the catalog", () => {
    const [chat, code] = sample.lines;
    const a = whyText(chat, catalog);
    expect(a.bar).toBe("good enough, 35 for chat");
    expect(a.rest).toContain("cheapest model that clears it");
    const b = whyText(code, catalog);
    expect(b.bar).toBe("frontier, 55 for code");
    expect(b.rest).toBe("GPT-6.2 Sol is already the cheapest model that clears it.");
  });
});

describe("call to action band", () => {
  it("offers a call only above $1,000 a month", () => {
    expect(ctaBand(1_000.01)).toBe("call");
    expect(ctaBand(1_000)).toBe("alerts");
  });
  it("is honest that there is little to gain under $50 a month", () => {
    expect(ctaBand(49.99)).toBe("quiet");
    expect(ctaBand(0)).toBe("quiet");
    expect(ctaBand(50)).toBe("alerts");
  });
});

describe("quality claims", () => {
  const status = (over: Partial<Line>) => barStatus(analyse([line(over)], catalog), catalog);
  it("claims every line meets its bar only when the recommended models do", () => {
    expect(status({})).toBe("all");
    // already below the frontier bar, and every model that clears it costs more
    expect(status({ model: "claude-haiku-5-5", quality: "frontier" })).toBe("no");
  });
  it("never labels a model frontier below the task's own bar", () => {
    const agentic = analyse([line({ task: "agentic", quality: "good" })], catalog).lines[0];
    for (const o of topOptions(agentic, catalog)) {
      const model = Object.values(catalog.models).find((m) => o.name.startsWith(m.name))!;
      if (o.tier === "frontier") expect(model.score).toBeGreaterThanOrEqual(catalog.minScore.agentic.frontier);
    }
  });
});

describe("why there is little to save", () => {
  const reason = (over: Partial<Line>) => quietReason(analyse([line(over)], catalog), catalog);
  it("calls a tiny bill small, not efficient, when most of it could go", () => {
    expect(reason({ model: "gpt-6.2-sol", requests: 500, inputTokens: 500, outputTokens: 100, repeatShare: 0 })).toBe("small");
  });
  it("says a line is below its bar instead of claiming it meets it", () => {
    expect(reason({ model: "claude-haiku-5-5", quality: "frontier", requests: 500 })).toBe("belowBar");
  });
  it("calls the cheapest eligible setup efficient, and says nothing when there is a real saving", () => {
    const small = { task: "classification", quality: "cheapest", requests: 500, repeatShare: 0, delayShare: 0 } as const;
    const cheapest = analyse([line(small)], catalog).lines[0].plan.parts[0][0];
    expect(reason({ ...small, model: cheapest })).toBe("efficient");
    expect(reason({})).toBeNull();
  });
});

describe("points text", () => {
  it("says which way a score moved, and what it is a score of", () => {
    expect(pointsText(-18)).toBe("18 benchmark points lower");
    expect(pointsText(4)).toBe("4 benchmark points higher");
  });
});
