import { describe, expect, it } from "vitest";
import { getModel } from "@/lib/pricing/models";
import { EXAMPLE_WORKLOAD, newLine, type Workload } from "@/lib/workload";
import { tierFor, requiredTier } from "@/lib/quality/tiers";
import { buildReport, downgradeTarget, planFor } from "./report";

const settings = EXAMPLE_WORKLOAD.settings;

describe("planFor", () => {
  it("moves to the cheapest model whose tier meets the requirement", () => {
    const line = { ...newLine("a"), modelId: "gpt-6.3-astra", taskType: "chat" as const, quality: "frontier" as const };
    const target = planFor(line, settings).downgradeTo;
    expect(target).toBeDefined();
    expect(tierFor(target!.id, "chat")).toBe(1);
  });

  it("never suggests a model below the required tier", () => {
    for (const quality of ["frontier", "good_enough", "cheapest"] as const) {
      for (const taskType of ["chat", "extraction", "code", "agentic"] as const) {
        const line = { ...newLine("a"), modelId: "gpt-6.3-astra", taskType, quality };
        const target = planFor(line, settings).downgradeTo;
        if (target) expect(tierFor(target.id, taskType)).toBeLessThanOrEqual(requiredTier(quality, taskType));
      }
    }
  });

  it("does not suggest a switch that saves less than 5%", () => {
    // Claude Opus 5.5 is also frontier for chat, at the same list price as Gemini 4 Carbon: not worth a migration.
    const line = { ...newLine("a"), modelId: "gemini-4-carbon", quality: "frontier" as const };
    const use = { requestsPerMonth: 10_000, avgInputTokens: 1_000, avgOutputTokens: 200 };
    expect(downgradeTarget(line, use)).toBeUndefined();
  });

  it("routes to the small model of the provider the main traffic ends up on", () => {
    const line = { ...newLine("a"), modelId: "gpt-6.2-sol", quality: "frontier" as const, routableShare: 0.3 };
    const plan = planFor(line, settings);
    const main = plan.downgradeTo ?? getModel(line.modelId);
    expect(plan.routing?.to.provider).toBe(main.provider);
    expect(plan.routing?.to.size).toBe("small");
  });

  it("only adds the levers the user filled in", () => {
    const line = { ...newLine("a"), modelId: "gpt-6.3-astra", quality: "frontier" as const };
    const plan = planFor(line, settings);
    expect(plan.routing).toBeUndefined();
    expect(plan.cache).toBeUndefined();
    expect(plan.batchShare).toBeUndefined();
  });
});

describe("buildReport", () => {
  const report = buildReport(EXAMPLE_WORKLOAD);

  it("adds the lines up", () => {
    const sum = report.lines.reduce((s, l) => s + l.waterfall.listCost, 0);
    expect(report.currentTotal).toBeCloseTo(sum, 8);
    expect(report.saving).toBeCloseTo(report.currentTotal - report.optimizedTotal, 8);
  });

  it("per-lever totals add up to the total saving (no double counting across lines)", () => {
    const sum = Object.values(report.byLever).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(report.saving, 8);
  });

  it("scales with the growth multiplier", () => {
    const doubled: Workload = { ...EXAMPLE_WORKLOAD, settings: { ...settings, growth: 2 } };
    expect(buildReport(doubled).currentTotal).toBeCloseTo(report.currentTotal * 2, 6);
  });

  it("lists up to 3 options that all meet the requirement, cheapest first", () => {
    for (const line of report.lines) {
      expect(line.options.length).toBeLessThanOrEqual(3);
      for (const o of line.options)
        expect(o.tier).toBeLessThanOrEqual(requiredTier(line.line.quality, line.line.taskType));
      const costs = line.options.map((o) => o.monthlyCost);
      expect(costs).toEqual([...costs].sort((a, b) => a - b));
    }
  });

  it("reports a zero saving share when there is no spend", () => {
    const empty: Workload = { ...EXAMPLE_WORKLOAD, lines: [{ ...newLine("a"), requestsPerMonth: 0 }] };
    expect(buildReport(empty).savingShare).toBe(0);
  });
});
