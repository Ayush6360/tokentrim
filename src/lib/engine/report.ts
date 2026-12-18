import { MODELS, getModel, modelFor } from "@/lib/pricing/models";
import type { ModelPrice } from "@/lib/pricing/types";
import { meetsRequirement, tierFor, type Tier } from "@/lib/quality/tiers";
import type { Settings, Workload, WorkloadLine } from "@/lib/workload";
import { monthlyListCost, type UsageLine } from "./currentCost";
import type { LeverPlan } from "./levers";
import { LEVER_ORDER, savingsWaterfall, type LeverName, type Waterfall } from "./waterfall";

/*
 * Turns the whole form into the numbers the results page shows.
 *
 * For each line: find the cheapest models whose quality tier for this task
 * meets the user's requirement, build a lever plan, and run the savings
 * waterfall. Then add the lines up. Because each line's waterfall steps add
 * up exactly, the per-lever totals across lines also add up exactly.
 */

/** Assumed share of cacheable input that is already in the cache. Shown on the results page. */
export const CACHE_HIT_RATE = 0.8;
export const COMMIT_DISCOUNT = 0.2;

/** Switching is only suggested when it saves at least this share of the line's list cost. */
export const MIN_DOWNGRADE_SAVING = 0.05;

export interface ModelOption {
  model: ModelPrice;
  /** List price for this line's traffic on this model, before any lever. */
  monthlyCost: number;
  /** Quality tier for this line's task type. */
  tier: Tier;
}

export interface LineReport {
  line: WorkloadLine;
  current: ModelPrice;
  plan: LeverPlan;
  waterfall: Waterfall;
  /** The 3 cheapest models that meet the line's quality requirement, cheapest first. */
  options: ModelOption[];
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

/** Every model that meets the line's quality requirement, cheapest first at list price. */
export function qualifyingModels(line: WorkloadLine, use: UsageLine): ModelOption[] {
  return MODELS.filter((m) => meetsRequirement(m.id, line.taskType, line.quality))
    .map((model) => ({ model, monthlyCost: monthlyListCost(use, model), tier: tierFor(model.id, line.taskType) }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);
}

/**
 * The model to move the main traffic to: the cheapest one that meets the
 * requirement, if it beats the current list price by MIN_DOWNGRADE_SAVING.
 * Small gains are not worth a migration and a round of quality testing.
 */
export function downgradeTarget(line: WorkloadLine, use: UsageLine): ModelPrice | undefined {
  const current = getModel(line.modelId);
  const best = qualifyingModels(line, use)[0];
  if (!best || best.model.id === current.id) return undefined;
  const currentCost = monthlyListCost(use, current);
  return best.monthlyCost <= currentCost * (1 - MIN_DOWNGRADE_SAVING) ? best.model : undefined;
}

export function planFor(line: WorkloadLine, settings: Settings): LeverPlan {
  const plan: LeverPlan = {};
  const target = downgradeTarget(line, usage(line, settings.growth));
  if (target) plan.downgradeTo = target;

  // Routing sends the simple share to the small model of whichever provider the main traffic is on.
  const main = plan.downgradeTo ?? getModel(line.modelId);
  const small = modelFor(main.provider, "small");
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

export function buildReport(workload: Workload): Report {
  const { settings } = workload;
  const byLever = Object.fromEntries(LEVER_ORDER.map((l) => [l, 0])) as Record<LeverName, number>;

  const lines = workload.lines.map((line): LineReport => {
    const current = getModel(line.modelId);
    const use = usage(line, settings.growth);
    const plan = planFor(line, settings);
    const waterfall = savingsWaterfall(use, current, plan);
    for (const step of waterfall.steps) byLever[step.lever] += step.saving;
    return { line, current, plan, waterfall, options: qualifyingModels(line, use).slice(0, 3) };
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
