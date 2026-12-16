import type { ModelPrice } from "@/lib/pricing/types";

/** Made-up prices with round numbers, so test math is easy to check by hand. */
const base = {
  provider: "openai",
  sourceUrl: "https://example.com",
  checkedOn: null,
} as const;

export const BIG: ModelPrice = {
  ...base,
  id: "big",
  displayName: "Big",
  size: "flagship",
  input: 2,
  output: 10,
  cacheRead: 0.2,
  cacheWrite: 2.5,
  batchMultiplier: 0.5,
};

export const SMALL: ModelPrice = {
  ...base,
  id: "small",
  displayName: "Small",
  size: "small",
  input: 0.2,
  output: 1,
  cacheRead: 0.02,
  cacheWrite: null,
  batchMultiplier: 0.5,
};

/** 10k requests * 1,000 in + 200 out. On BIG: 10M in * $2 + 2M out * $10 = $40. */
export const LINE = { requestsPerMonth: 10_000, avgInputTokens: 1_000, avgOutputTokens: 200 };
