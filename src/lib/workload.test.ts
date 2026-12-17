import { describe, expect, it } from "vitest";
import { EXAMPLE_WORKLOAD, parseWorkload } from "./workload";

describe("parseWorkload", () => {
  it("gives the example when nothing is saved", () => {
    expect(parseWorkload(null)).toBe(EXAMPLE_WORKLOAD);
  });

  it("reads back a valid saved workload", () => {
    const saved = { ...EXAMPLE_WORKLOAD, settings: { ...EXAMPLE_WORKLOAD.settings, growth: 2 } };
    expect(parseWorkload(JSON.stringify(saved)).settings.growth).toBe(2);
  });

  it("falls back to the example on broken JSON or bad values", () => {
    expect(parseWorkload("{not json")).toBe(EXAMPLE_WORKLOAD);
    const badShare = structuredClone(EXAMPLE_WORKLOAD);
    badShare.lines[0].cacheableShare = 1.5;
    expect(parseWorkload(JSON.stringify(badShare))).toBe(EXAMPLE_WORKLOAD);
    const badModel = structuredClone(EXAMPLE_WORKLOAD);
    badModel.lines[0].modelId = "gpt-99";
    expect(parseWorkload(JSON.stringify(badModel))).toBe(EXAMPLE_WORKLOAD);
  });
});
