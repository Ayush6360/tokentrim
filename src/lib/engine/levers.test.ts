import { describe, expect, it } from "vitest";
import { monthlyListCost } from "./currentCost";
import { applyBatch, costWithPlan } from "./levers";
import { BIG, LINE, SMALL } from "./testModels";

describe("costWithPlan", () => {
  it("equals the list cost when no lever is used", () => {
    expect(costWithPlan(LINE, BIG)).toBeCloseTo(monthlyListCost(LINE, BIG));
    expect(costWithPlan(LINE, BIG)).toBeCloseTo(40);
  });

  it("downgrade: prices everything on the new model", () => {
    // 10M in * 0.2 + 2M out * 1 = 4
    expect(costWithPlan(LINE, BIG, { downgradeTo: SMALL })).toBeCloseTo(4);
  });

  it("routing: splits requests between the two models", () => {
    // 75% on BIG (30) + 25% on SMALL (1) = 31
    expect(costWithPlan(LINE, BIG, { routing: { to: SMALL, share: 0.25 } })).toBeCloseTo(31);
  });

  it("caching: bills cache hits, cache writes and fresh input separately", () => {
    // 10M input: 5M fresh * 2 = 10; 4M hits * 0.2 = 0.8; 1M writes * 2.5 = 2.5 -> 13.3
    // plus output 2M * 10 = 20 -> 33.3
    expect(
      costWithPlan(LINE, BIG, { cache: { cacheableShare: 0.5, hitRate: 0.8 } }),
    ).toBeCloseTo(33.3);
  });

  it("caching: does nothing for a model with no cache price", () => {
    const noCache = { ...BIG, cacheRead: null };
    expect(
      costWithPlan(LINE, noCache, { cache: { cacheableShare: 1, hitRate: 1 } }),
    ).toBeCloseTo(40);
  });

  it("commit: takes the discount off the final total", () => {
    expect(costWithPlan(LINE, BIG, { commitDiscount: 0.2 })).toBeCloseTo(32);
  });

  it("rejects shares outside 0-1", () => {
    expect(() => costWithPlan(LINE, BIG, { batchShare: 1.5 })).toThrow(RangeError);
    expect(() => costWithPlan(LINE, BIG, { commitDiscount: -0.1 })).toThrow(RangeError);
  });
});

describe("batch lever", () => {
  it("discounts only the batched share", () => {
    expect(applyBatch(100, 0.4, 0.5)).toBeCloseTo(80);
  });

  it("changes nothing when the provider has no batch tier", () => {
    expect(applyBatch(100, 0.4, null)).toBe(100);
  });

  it("works inside costWithPlan", () => {
    // half the requests at half price: 20 + 10 = 30
    expect(costWithPlan(LINE, BIG, { batchShare: 0.5 })).toBeCloseTo(30);
  });

  it("stacks with caching by default", () => {
    // all cached (33.3, see caching test), all batched at half price -> 16.65
    const plan = { cache: { cacheableShare: 0.5, hitRate: 0.8 }, batchShare: 1 };
    expect(costWithPlan(LINE, BIG, plan)).toBeCloseTo(16.65);
  });

  it("drops the cache discount for batched requests when the provider does not stack them", () => {
    const groqLike = { ...BIG, batchStacksWithCache: false };
    const plan = { cache: { cacheableShare: 0.5, hitRate: 0.8 }, batchShare: 0.5 };
    // half at the cached price (33.3 / 2) + half at the plain price, batched (40 / 2 * 0.5)
    expect(costWithPlan(LINE, groqLike, plan)).toBeCloseTo(16.65 + 10);
  });
});
