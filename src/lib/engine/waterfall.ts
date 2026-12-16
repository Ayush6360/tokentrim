import type { ModelPrice } from "@/lib/pricing/types";
import type { UsageLine } from "./currentCost";
import { costWithPlan, type LeverPlan } from "./levers";

export type LeverName = "downgrade" | "routing" | "cache" | "batch" | "commit";

/** Fixed order the levers are switched on in. Earlier levers get credit first. */
export const LEVER_ORDER: readonly LeverName[] = ["downgrade", "routing", "cache", "batch", "commit"];

export interface WaterfallStep {
  lever: LeverName;
  /** Dollars this lever saves on top of the levers before it. */
  saving: number;
  /** Monthly cost after this lever is switched on. */
  costAfter: number;
}

export interface Waterfall {
  listCost: number;
  finalCost: number;
  steps: WaterfallStep[];
}

const PLAN_KEY: Record<LeverName, keyof LeverPlan> = {
  downgrade: "downgradeTo",
  routing: "routing",
  cache: "cache",
  batch: "batchShare",
  commit: "commitDiscount",
};

/**
 * Switch the levers on one at a time and record how much each one saves.
 *
 * Why this cannot double count: every step's saving is
 * "cost before this lever" minus "cost after it", with all earlier levers
 * already on. The steps form a chain from listCost down to finalCost, so they
 * always add up to exactly listCost - finalCost.
 *
 * The catch: a lever's credit depends on the order. Routing to a small model
 * first means caching has less expensive input left to save on.
 */
export function savingsWaterfall(line: UsageLine, current: ModelPrice, plan: LeverPlan): Waterfall {
  const listCost = costWithPlan(line, current, {});
  const partial: LeverPlan = {};
  const steps: WaterfallStep[] = [];
  let before = listCost;

  for (const lever of LEVER_ORDER) {
    const key = PLAN_KEY[lever];
    if (plan[key] === undefined) continue;
    Object.assign(partial, { [key]: plan[key] });
    const after = costWithPlan(line, current, partial);
    steps.push({ lever, saving: before - after, costAfter: after });
    before = after;
  }

  return { listCost, finalCost: before, steps };
}
