import { describe, expect, it } from "vitest";
import { monthlyListCost } from "./currentCost";
import type { ModelPrice } from "@/lib/pricing/types";

const fake: ModelPrice = {
  id: "test-model",
  provider: "openai",
  displayName: "Test",
  size: "mid",
  input: 2,
  output: 10,
  cacheRead: null,
  cacheWrite: null,
  batchMultiplier: null,
  sourceUrl: "https://example.com",
  checkedOn: "2026-12-15",
};

describe("monthlyListCost", () => {
  it("prices input and output tokens per million", () => {
    // 10k requests * 1,000 in = 10M in tokens -> $20; 10k * 200 out = 2M -> $20
    expect(
      monthlyListCost({ requestsPerMonth: 10_000, avgInputTokens: 1_000, avgOutputTokens: 200 }, fake),
    ).toBeCloseTo(40);
  });

  it("is zero for zero requests", () => {
    expect(
      monthlyListCost({ requestsPerMonth: 0, avgInputTokens: 1_000, avgOutputTokens: 200 }, fake),
    ).toBe(0);
  });
});
