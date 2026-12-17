import { describe, expect, it } from "vitest";
import { catalog } from "./engine/catalog";
import { draftsSchema, newDraft, resolveModel, suggestModels, validateDraft, type Draft } from "./workload";

const GOOD: Draft = {
  ...newDraft(),
  model: "GPT-6.3 Astra · OpenAI",
  requests: "1,200,000",
  inputTokens: "1,800",
  outputTokens: "350",
  repeatPct: "70",
  waitPct: "0",
};

describe("model matching", () => {
  it("matches by label, name or id, ignoring case and punctuation", () => {
    for (const text of ["GPT-6.3 Astra · OpenAI", "gpt-6.3 astra", "gpt-6.3-astra"]) {
      expect(resolveModel(text, catalog)).toBe("gpt-6.3-astra");
    }
    expect(resolveModel("GPT-6.3 Astro", catalog)).toBeNull();
    expect(resolveModel("", catalog)).toBeNull();
  });

  it("suggests the closest names for a typo", () => {
    expect(suggestModels("GPT-6.3 Astro", catalog)[0]).toBe("GPT-6.3 Astra");
  });
});

describe("draft validation", () => {
  it("turns text fields into a typed line", () => {
    const { line, errors } = validateDraft(GOOD, catalog);
    expect(errors).toEqual({});
    expect(line).toMatchObject({
      model: "gpt-6.3-astra",
      requests: 1_200_000,
      inputTokens: 1_800,
      outputTokens: 350,
      repeatShare: 0.7,
      delayShare: 0,
      usesCaching: false,
    });
  });

  it("reports each bad field instead of stopping at the first", () => {
    const { line, errors } = validateDraft(
      { ...GOOD, model: "GPT-6.3 Astro", inputTokens: "", outputTokens: "-350", repeatPct: "140" },
      catalog,
    );
    expect(line).toBeNull();
    expect(Object.keys(errors).sort()).toEqual(["inputTokens", "model", "outputTokens", "repeatPct"]);
  });

  it("rejects fractions, text and huge numbers where a whole count is needed", () => {
    for (const requests of ["1.5", "lots", "99999999999"]) {
      expect(validateDraft({ ...GOOD, requests }, catalog).errors.requests).toBeTruthy();
    }
  });
});

describe("saved state", () => {
  it("is rejected when it does not match the schema", () => {
    expect(draftsSchema.safeParse([{ ...GOOD, task: "poetry" }]).success).toBe(false);
    expect(draftsSchema.safeParse("nope").success).toBe(false);
    expect(draftsSchema.safeParse([GOOD]).success).toBe(true);
  });
});
