import type { ModelPrice } from "@/lib/pricing/types";

export interface UsageLine {
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
}

const PER_MILLION = 1_000_000;

/** Monthly list-price cost of a workload line with no levers applied. */
export function monthlyListCost(line: UsageLine, price: ModelPrice): number {
  const inputTokens = line.requestsPerMonth * line.avgInputTokens;
  const outputTokens = line.requestsPerMonth * line.avgOutputTokens;
  return (inputTokens * price.input + outputTokens * price.output) / PER_MILLION;
}
