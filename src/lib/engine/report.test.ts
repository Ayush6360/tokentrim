import { describe, expect, it } from "vitest";
import { getModel } from "@/lib/pricing/models";
import { EXAMPLE_WORKLOAD, newLine, type Workload } from "@/lib/workload";
import { buildReport, oneTierDown, planFor } from "./report";

const settings = EXAMPLE_WORKLOAD.settings;

describe("planFor", () => {
  it("does not downgrade unless the user allows it", () => {
    const line = { ...newLine("a"), modelId: "claude-opus-5-5" };
    expect(planFor(line, settings).downgradeTo).toBeUndefined();
    expect(planFor(line, { ...settings, allowDowngrade: true }).downgradeTo?.id).toBe("claude-sonnet-5-5");
  });

  it("skips the downgrade when the provider has no model one tier down", () => {
    expect(oneTierDown(getModel("deepseek-v4-pro"))).toBeUndefined();
    expect(oneTierDown(getModel("claude-haiku-5-5"))).toBeUndefined();
  });

  it("routes to the provider's small model, but not when already on it", () => {
    const line = { ...newLine("a"), modelId: "gpt-6.2-sol", routableShare: 0.3 };
    expect(planFor(line, settings).routing?.to.id).toBe("gpt-6-luna");
    expect(planFor({ ...line, modelId: "gpt-6-luna" }, settings).routing).toBeUndefined();
  });

  it("only adds the levers the user filled in", () => {
    const plan = planFor(newLine("a"), settings);
    expect(plan).toEqual({});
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

  it("lists up to 3 cheaper-first alternatives of the same size at other providers", () => {
    for (const line of report.lines) {
      expect(line.alternatives.length).toBeLessThanOrEqual(3);
      for (const alt of line.alternatives) {
        expect(alt.model.size).toBe(line.current.size);
        expect(alt.model.provider).not.toBe(line.current.provider);
      }
      const costs = line.alternatives.map((a) => a.monthlyCost);
      expect(costs).toEqual([...costs].sort((a, b) => a - b));
    }
  });

  it("reports a zero saving share when there is no spend", () => {
    const empty: Workload = { ...EXAMPLE_WORKLOAD, lines: [{ ...newLine("a"), requestsPerMonth: 0 }] };
    expect(buildReport(empty).savingShare).toBe(0);
  });
});
