import type { ModelPrice } from "@/lib/pricing/types";
import type { UsageLine } from "./currentCost";

/*
 * How the levers fit together (and why nothing is counted twice):
 *
 * We never compute "savings from lever A" and "savings from lever B" and add
 * them up. Instead we compute ONE cost for the workload with every chosen
 * lever applied together, in a single pass:
 *
 *   1. downgrade  -> which model serves the main traffic
 *   2. routing    -> split requests: some go to a cheaper model instead
 *   3. caching    -> inside each split, part of the input is billed at the cache price
 *   4. batch      -> part of each split's requests gets the batch discount
 *   5. commit     -> a flat discount on whatever is left
 *
 * Each step only ever works on what the previous steps left over, so the
 * final cost can never go below zero and the savings can never exceed the
 * original bill. waterfall.ts turns this into "how much did each lever save".
 */

export interface LeverPlan {
  /** Serve the main traffic with this model instead of the current one. */
  downgradeTo?: ModelPrice;
  /** Send `share` (0-1) of requests to a cheaper model, e.g. easy queries to a small model. */
  routing?: { to: ModelPrice; share: number };
  /**
   * Prompt caching. `cacheableShare` = share of input tokens that are a repeated prefix
   * (system prompt, docs). `hitRate` = how often that prefix is already in the cache.
   */
  cache?: { cacheableShare: number; hitRate: number };
  /** Share (0-1) of requests that can wait for the batch API (results within ~24h). */
  batchShare?: number;
  /** Committed-spend discount, e.g. 0.2 for 20% off. Applied last. */
  commitDiscount?: number;
}

const PER_MILLION = 1_000_000;

function assertShare(name: string, value: number | undefined): void {
  if (value === undefined) return;
  if (!Number.isFinite(value) || value < 0 || value > 1) {
    throw new RangeError(`${name} must be between 0 and 1, got ${value}`);
  }
}

/** Cost of `inputTokens` on `price`, with part of them read from the cache. */
export function inputCost(
  inputTokens: number,
  price: ModelPrice,
  cache: LeverPlan["cache"],
): number {
  // A provider with no published cache price gets no caching lever.
  if (!cache || price.cacheRead === null) return (inputTokens * price.input) / PER_MILLION;

  const cacheable = inputTokens * cache.cacheableShare;
  const hits = cacheable * cache.hitRate; // read from cache: cheap
  const misses = cacheable - hits; // written to cache: cacheWrite, or normal input if no surcharge
  const fresh = inputTokens - cacheable; // the part that changes every request

  return (
    (fresh * price.input + hits * price.cacheRead + misses * (price.cacheWrite ?? price.input)) /
    PER_MILLION
  );
}

/**
 * Apply the batch discount to `share` of a cost.
 *
 *   - `cost` is what these requests cost without batching.
 *   - `share` (0-1) of them go through the batch API; the rest stay at full price.
 *   - The batched part costs `multiplier` times as much (0.5 = half price).
 *   - If `multiplier` is null, the provider has no batch tier: cost is unchanged.
 *   Example: cost 100, share 0.4, multiplier 0.5 -> 60 full-price + 40 * 0.5 = 80.
 */
export function applyBatch(cost: number, share: number, multiplier: number | null): number {
  if (multiplier === null) return cost;
  const fullPrice = cost * (1 - share);
  const batched = cost * share * multiplier;
  return fullPrice + batched;
}

/** Cost of `requests` requests of this line's shape, served by `price`, with cache and batch. */
function segmentCost(requests: number, line: UsageLine, price: ModelPrice, plan: LeverPlan): number {
  const output = (requests * line.avgOutputTokens * price.output) / PER_MILLION;
  const withCache = inputCost(requests * line.avgInputTokens, price, plan.cache) + output;
  const batchShare = plan.batchShare ?? 0;

  if (price.batchStacksWithCache === false && price.batchMultiplier !== null) {
    // Batched requests lose the cache discount, so they start from the no-cache cost.
    const noCache = inputCost(requests * line.avgInputTokens, price, undefined) + output;
    return withCache * (1 - batchShare) + noCache * batchShare * price.batchMultiplier;
  }
  return applyBatch(withCache, batchShare, price.batchMultiplier);
}

/** Monthly cost of a workload line on `current` with every lever in `plan` applied together. */
export function costWithPlan(line: UsageLine, current: ModelPrice, plan: LeverPlan = {}): number {
  assertShare("routing.share", plan.routing?.share);
  assertShare("cache.cacheableShare", plan.cache?.cacheableShare);
  assertShare("cache.hitRate", plan.cache?.hitRate);
  assertShare("batchShare", plan.batchShare);
  assertShare("commitDiscount", plan.commitDiscount);

  const main = plan.downgradeTo ?? current;
  const routedShare = plan.routing?.share ?? 0;
  const routed = line.requestsPerMonth * routedShare;
  const kept = line.requestsPerMonth - routed;

  let total = segmentCost(kept, line, main, plan);
  if (plan.routing && routed > 0) total += segmentCost(routed, line, plan.routing.to, plan);

  return total * (1 - (plan.commitDiscount ?? 0));
}
