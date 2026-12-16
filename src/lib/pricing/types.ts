export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelSize = "flagship" | "mid" | "small";

/** All prices are USD per 1M tokens, copied from the official page in `sourceUrl`. */
export interface ModelPrice {
  id: string;
  provider: ProviderId;
  displayName: string;
  size: ModelSize;
  input: number;
  output: number;
  /** Price for a cache hit (cached input read). null = provider publishes no cache price. */
  cacheRead: number | null;
  /** Price to write a prefix into the cache, if the provider charges extra for it. */
  cacheWrite: number | null;
  /** Batch multiplier on input and output (0.5 = 50% off). null = no batch tier. */
  batchMultiplier: number | null;
  /**
   * false = a batched request pays the batch rate on all input, with no cache discount on top
   * (Groq works this way). Leave out when the two discounts stack, which is the usual case.
   */
  batchStacksWithCache?: boolean;
  sourceUrl: string;
  /** Date (YYYY-MM-DD) a person checked this price on `sourceUrl`. null = not verified yet. */
  checkedOn: string | null;
}
