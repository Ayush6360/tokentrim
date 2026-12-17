import { MODELS, getModel, modelFor } from "@/lib/pricing/models";
import type { ModelPrice } from "@/lib/pricing/types";
import type { Settings, Workload, WorkloadLine } from "@/lib/workload";
import { monthlyListCost, type UsageLine } from "./currentCost";
import type { LeverPlan } from "./levers";
import { LEVER_ORDER, savingsWaterfall, type LeverName, type Waterfall } from "./waterfall";

/*
 * Turns the whole form into the numbers the results page shows.
 *
 * For each line: build a lever plan from what the user told us, run the
 * savings waterfall, and find the 3 cheapest same-size models at other
 * providers. Then add the lines up. Because each line's waterfall steps add
 * up exactly, the per-lever totals across lines also add up exactly.
 */

/** Assumed share of cacheable input that is already in the cache. Shown on the results page. */
export const CACHE_HIT_RATE = 0.8;
export const COMMIT_DISCOUNT = 0.2;

export interface Alternative {
  model: ModelPrice;
  monthlyCost: number;
}

export interface LineReport {
  line: WorkloadLine;
  current: ModelPrice;
  plan: LeverPlan;
  waterfall: Waterfall;
  /** Up to 3 same-size models at other providers, cheapest first, at list price. */
  alternatives: Alternative[];
}

export interface Report {
  lines: LineReport[];
  currentTotal: number;
  optimizedTotal: number;
  saving: number;
  /** 0-1. 0 when there is no spend. */
  savingShare: number;
  byLever: Record<LeverName, number>;
}

/** Same provider, one size smaller. undefined when there is no such model (e.g. DeepSeek has no mid). */
export function oneTierDown(model: ModelPrice): ModelPrice | undefined {
  if (model.size === "flagship") return modelFor(model.provider, "mid");
  if (model.size === "mid") return modelFor(model.provider, "small");
  return undefined;
}

export function planFor(line: WorkloadLine, settings: Settings): LeverPlan {
  const current = getModel(line.modelId);
  const plan: LeverPlan = {};

  if (settings.allowDowngrade) {
    const lower = oneTierDown(current);
    if (lower) plan.downgradeTo = lower;
  }

  const main = plan.downgradeTo ?? current;
  const small = modelFor(current.provider, "small");
  if (line.routableShare > 0 && small && small.id !== main.id) {
    plan.routing = { to: small, share: line.routableShare };
  }
  if (line.cacheableShare > 0) {
    plan.cache = { cacheableShare: line.cacheableShare, hitRate: CACHE_HIT_RATE };
  }
  if (line.batchableShare > 0) plan.batchShare = line.batchableShare;
  if (settings.commitDiscount) plan.commitDiscount = COMMIT_DISCOUNT;

  return plan;
}

function usage(line: WorkloadLine, growth: number): UsageLine {
  return {
    requestsPerMonth: line.requestsPerMonth * growth,
    avgInputTokens: line.avgInputTokens,
    avgOutputTokens: line.avgOutputTokens,
  };
}

function alternativesFor(current: ModelPrice, use: UsageLine): Alternative[] {
  return MODELS.filter((m) => m.size === current.size && m.provider !== current.provider)
    .map((model) => ({ model, monthlyCost: monthlyListCost(use, model) }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, 3);
}

export function buildReport(workload: Workload): Report {
  const { settings } = workload;
  const byLever = Object.fromEntries(LEVER_ORDER.map((l) => [l, 0])) as Record<LeverName, number>;

  const lines = workload.lines.map((line): LineReport => {
    const current = getModel(line.modelId);
    const use = usage(line, settings.growth);
    const plan = planFor(line, settings);
    const waterfall = savingsWaterfall(use, current, plan);
    for (const step of waterfall.steps) byLever[step.lever] += step.saving;
    return { line, current, plan, waterfall, alternatives: alternativesFor(current, use) };
  });

  const currentTotal = lines.reduce((s, l) => s + l.waterfall.listCost, 0);
  const optimizedTotal = lines.reduce((s, l) => s + l.waterfall.finalCost, 0);
  const saving = currentTotal - optimizedTotal;

  return {
    lines,
    currentTotal,
    optimizedTotal,
    saving,
    savingShare: currentTotal > 0 ? saving / currentTotal : 0,
    byLever,
  };
}
