import { percent } from "@/lib/format";
import { getModel } from "@/lib/pricing/models";
import { QUALITY_LABELS, TASK_LABELS, TIER_LABELS, benchmarkName, benchmarkScore, tierFor } from "@/lib/quality/tiers";
import { CACHE_HIT_RATE, type LineReport } from "./report";

/*
 * One sentence per line explaining the biggest change, built from the same
 * numbers the engine used. No LLM: the reason must match the math exactly.
 */

function scoreText(modelId: string, task: LineReport["line"]["taskType"]): string {
  const score = benchmarkScore(modelId, task);
  return score === null ? "not ranked" : String(score);
}

export function reasonFor(r: LineReport): string {
  const { line, current, plan, waterfall } = r;
  const task = line.taskType;
  const taskName = TASK_LABELS[task].toLowerCase();
  const quality = `"${QUALITY_LABELS[line.quality].toLowerCase()}"`;

  if (plan.downgradeTo) {
    const to = plan.downgradeTo;
    const listSaving = waterfall.steps.find((s) => s.lever === "downgrade")?.saving ?? 0;
    const share = waterfall.listCost > 0 ? listSaving / waterfall.listCost : 0;
    return (
      `${to.displayName} is ${TIER_LABELS[tierFor(to.id, task)].toLowerCase()} tier for ${taskName} ` +
      `(${benchmarkName(task)} ${scoreText(to.id, task)} vs ${scoreText(current.id, task)}), which meets ${quality}, ` +
      `and costs ${percent(share)} less for the same traffic.`
    );
  }

  const biggest = [...waterfall.steps].sort((a, b) => b.saving - a.saving)[0];
  if (!biggest || biggest.saving < 0.005) {
    return `${current.displayName} is already the cheapest model that meets ${quality} for ${taskName}, and nothing here repeats or can wait, so there is nothing honest to cut.`;
  }

  switch (biggest.lever) {
    case "routing":
      return `Most of the saving comes from sending the ${percent(plan.routing?.share ?? 0)} of simple requests to ${plan.routing?.to.displayName}, while hard ones stay on ${current.displayName}.`;
    case "cache":
      return `Most of the saving comes from caching the repeated ${percent(plan.cache?.cacheableShare ?? 0)} of the prompt, which ${current.displayName} bills at a fraction of the normal input price (assuming ${percent(CACHE_HIT_RATE)} cache hits).`;
    case "batch":
      return `Most of the saving comes from running the ${percent(plan.batchShare ?? 0)} of requests that can wait through the batch API, which ${current.displayName} prices lower.`;
    case "commit":
      return `${current.displayName} already fits ${quality}, so the saving is the assumed 20% committed-capacity discount.`;
    default:
      return "";
  }
}

/** One short sentence on what you give up by picking this option instead of the current model. */
export function tradeOff(optionId: string, r: LineReport): string {
  const task = r.line.taskType;
  if (optionId === r.current.id) return "Your current model: no migration.";
  const mine = benchmarkScore(r.current.id, task);
  const theirs = benchmarkScore(optionId, task);
  const sameProvider = getModel(optionId).provider === r.current.provider;
  const switching = sameProvider ? "Same provider, small code change" : "New provider: new API key and prompt testing";
  if (mine === null || theirs === null) return `${switching}; no public score to compare.`;
  const diff = theirs - mine;
  if (Math.abs(diff) < 5) return `${switching}; about the same ${benchmarkName(task)} score.`;
  return `${switching}; ${Math.abs(diff)} points ${diff > 0 ? "higher" : "lower"} on ${benchmarkName(task)}.`;
}
