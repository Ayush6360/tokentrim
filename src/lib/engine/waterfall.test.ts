import { describe, expect, it } from "vitest";
import { costWithPlan, type LeverPlan } from "./levers";
import { savingsWaterfall } from "./waterfall";
import { BIG, LINE, SMALL } from "./testModels";

const ALL: LeverPlan = {
  downgradeTo: { ...BIG, id: "mid", input: 1, output: 5, cacheRead: 0.1, cacheWrite: 1.25 },
  routing: { to: SMALL, share: 0.3 },
  cache: { cacheableShare: 0.6, hitRate: 0.9 },
  batchShare: 0.4,
  commitDiscount: 0.2,
};

describe("no double counting", () => {
  it("lever savings add up to exactly list cost minus final cost", () => {
    const w = savingsWaterfall(LINE, BIG, ALL);
    const sum = w.steps.reduce((s, step) => s + step.saving, 0);
    expect(sum).toBeCloseTo(w.listCost - w.finalCost, 10);
    expect(w.finalCost).toBeCloseTo(costWithPlan(LINE, BIG, ALL), 10);
  });

  it("never saves more than the bill or goes below zero", () => {
    const w = savingsWaterfall(LINE, BIG, ALL);
    expect(w.finalCost).toBeGreaterThan(0);
    expect(w.listCost - w.finalCost).toBeLessThan(w.listCost);
    for (const step of w.steps) expect(step.saving).toBeGreaterThanOrEqual(0);
  });

  it("is less than naively adding each lever's saving on its own", () => {
    // The naive (wrong) way: price each lever alone against the list cost and add them up.
    const list = costWithPlan(LINE, BIG);
    const alone = (Object.keys(ALL) as (keyof LeverPlan)[]).map(
      (key) => list - costWithPlan(LINE, BIG, { [key]: ALL[key] }),
    );
    const naive = alone.reduce((a, b) => a + b, 0);
    const real = list - costWithPlan(LINE, BIG, ALL);
    expect(real).toBeLessThan(naive);
  });

  it("skips levers that are not in the plan", () => {
    const w = savingsWaterfall(LINE, BIG, { commitDiscount: 0.2 });
    expect(w.steps.map((s) => s.lever)).toEqual(["commit"]);
    expect(w.steps[0].saving).toBeCloseTo(8);
  });
});
