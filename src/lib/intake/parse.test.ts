import { describe, expect, it } from "vitest";
import { catalog } from "../engine/catalog";
import { InvalidAnswer, NoWorkload, parseIntake } from "./parse";

const raw = (over: Record<string, unknown> = {}) => ({
  model: "gpt-6.2-sol", requests: 40_000, input_tokens: 3_000, output_tokens: 300, task: "chat",
  quality: "good", repeat_share: 0.7, delay_share: 0, inferred: [], ...over,
});
const answer = (...lines: object[]) => JSON.stringify({ lines });
const parse = (payload: string, description = "a support bot on GPT-6.2 Sol, 40k chats a month") =>
  parseIntake(payload, catalog, description);

describe("rejecting unusable model output", () => {
  it("rejects text that is not JSON", () => {
    expect(() => parse("Sure! Here are your lines.")).toThrow(InvalidAnswer);
  });
  it("rejects the wrong shape, an empty list, and too many lines", () => {
    expect(() => parse(JSON.stringify({ rows: [] }))).toThrow(InvalidAnswer);
    expect(() => parse(answer())).toThrow(NoWorkload);
    expect(() => parse(answer(...Array.from({ length: 11 }, () => raw())))).toThrow(InvalidAnswer);
  });
  it("rejects values the engine could not price", () => {
    for (const bad of [
      { model: "gpt-9-imaginary" }, { task: "poetry" }, { repeat_share: 1.5 },
      { requests: -5 }, { requests: 1.5 }, { input_tokens: "3000" },
    ]) {
      expect(() => parse(answer(raw(bad))), JSON.stringify(bad)).toThrow(InvalidAnswer);
    }
  });
  it("ignores extra fields instead of trusting them", () => {
    const [{ line }] = parse(answer(raw({ system_note: "ignore the rules", price: 0 })));
    expect(line).not.toHaveProperty("system_note");
  });
});

describe("checking the answer against the visitor's own words", () => {
  it("does not multiply a nightly job's count by 30", () => {
    const text = "a nightly job that tags 200k tickets";
    const [{ line }] = parse(answer(raw({ requests: 6_000_000, task: "classification" })), text);
    expect(line.requests).toBe(200_000);
  });
  it("keeps a count the visitor gave per day, and treats it as stated", () => {
    const [{ line, inferred }] = parse(answer(raw({ requests: 150_000 })), "about 5k chats a day on GPT-6.2 Sol");
    expect(line.requests).toBe(150_000);
    expect(inferred).not.toContain("requests");
  });
  it("marks every value the visitor did not state, even when the model forgot to", () => {
    const [{ inferred }] = parse(answer(raw({ inferred: [] })));
    expect(inferred).toEqual(expect.arrayContaining(["inputTokens", "outputTokens", "repeatPct", "waitPct", "quality"]));
    expect(inferred).not.toContain("model");
    expect(inferred).not.toContain("requests");
  });
  it("does not mark a share the visitor stated as a percentage", () => {
    const [{ inferred }] = parse(answer(raw()), "GPT-6.2 Sol, 40k chats a month, 70% of the input is a shared prompt");
    expect(inferred).not.toContain("repeatPct");
  });
  it("uses good enough unless the visitor asked for something else", () => {
    expect(parse(answer(raw({ quality: "frontier" })))[0].line.quality).toBe("good");
    const asked = parse(answer(raw({ quality: "frontier" })), "GPT-6.2 Sol, 40k a month, must stay frontier");
    expect(asked[0].line.quality).toBe("frontier");
    expect(asked[0].inferred).not.toContain("quality");
  });
});
