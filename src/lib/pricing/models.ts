import type { ModelPrice, ModelSize, ProviderId } from "./types";

/*
 * Price table, USD per 1M tokens, standard tier, short-context prices.
 * Checked by hand on each provider's page on the date in `checkedOn`.
 * PRICING_SOURCES.md explains each source and the judgment calls.
 */

const CHECKED = "2026-12-17";

const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const OPENAI = "https://developers.openai.com/api/docs/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing/";
const GROQ = "https://console.groq.com/docs/models";

export const MODELS: readonly ModelPrice[] = [
  // Anthropic: batch 50% off and stacks with caching. cacheWrite = 5-minute cache write.
  { id: "claude-opus-5-5", provider: "anthropic", displayName: "Claude Opus 5.5", size: "flagship", input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5, batchMultiplier: 0.5, sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: "claude-sonnet-5-5", provider: "anthropic", displayName: "Claude Sonnet 5.5", size: "mid", input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5, batchMultiplier: 0.5, sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: "claude-haiku-5-5", provider: "anthropic", displayName: "Claude Haiku 5.5", size: "small", input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125, batchMultiplier: 0.5, sourceUrl: ANTHROPIC, checkedOn: CHECKED },

  // OpenAI: short-context (≤272k) prices. The half-price table on the page is the Batch tab.
  // cacheWrite = 30-minute cache write.
  { id: "gpt-6.3-astra", provider: "openai", displayName: "GPT-6.3 Astra", size: "flagship", input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10, batchMultiplier: 0.5, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-6.2-sol", provider: "openai", displayName: "GPT-6.2 Sol", size: "mid", input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5, batchMultiplier: 0.5, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-6-luna", provider: "openai", displayName: "GPT-6 Luna", size: "small", input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125, batchMultiplier: 0.5, sourceUrl: OPENAI, checkedOn: CHECKED },

  // Google: batch 50% off. Gemini 4 models use implicit caching (no storage fee).
  // Flash-Lite's per-hour cache storage fee is not modelled.
  { id: "gemini-4-carbon", provider: "google", displayName: "Gemini 4 Carbon", size: "flagship", input: 4, output: 20, cacheRead: 0.2, cacheWrite: null, batchMultiplier: 0.5, sourceUrl: GOOGLE, checkedOn: CHECKED },
  { id: "gemini-4-hydrogen", provider: "google", displayName: "Gemini 4 Hydrogen", size: "mid", input: 1.5, output: 7.5, cacheRead: 0.075, cacheWrite: null, batchMultiplier: 0.5, sourceUrl: GOOGLE, checkedOn: CHECKED },
  { id: "gemini-3.5-flash-lite", provider: "google", displayName: "Gemini 3.5 Flash-Lite", size: "small", input: 0.3, output: 2.5, cacheRead: 0.03, cacheWrite: null, batchMultiplier: 0.5, sourceUrl: GOOGLE, checkedOn: CHECKED },

  // Mistral: Batch tab is 50% off on every model.
  { id: "mistral-large-4", provider: "mistral", displayName: "Mistral Large 4", size: "flagship", input: 0.7, output: 2.1, cacheRead: 0.07, cacheWrite: null, batchMultiplier: 0.5, sourceUrl: MISTRAL, checkedOn: CHECKED },
  { id: "mistral-small-4", provider: "mistral", displayName: "Mistral Small 4", size: "mid", input: 0.15, output: 0.6, cacheRead: null, cacheWrite: null, batchMultiplier: 0.5, sourceUrl: MISTRAL, checkedOn: CHECKED },
  { id: "ministral-3-3b", provider: "mistral", displayName: "Ministral 3 (3B)", size: "small", input: 0.1, output: 0.1, cacheRead: null, cacheWrite: null, batchMultiplier: 0.5, sourceUrl: MISTRAL, checkedOn: CHECKED },

  // DeepSeek: peak prices (off-peak is half). cacheRead = "input, cache hit". No batch API.
  { id: "deepseek-v4-pro", provider: "deepseek", displayName: "DeepSeek V4 Pro", size: "flagship", input: 1.32, output: 3.96, cacheRead: 0.044, cacheWrite: null, batchMultiplier: null, sourceUrl: DEEPSEEK, checkedOn: CHECKED },
  { id: "deepseek-flash", provider: "deepseek", displayName: "DeepSeek Flash (V4.1)", size: "small", input: 0.3, output: 1.2, cacheRead: 0.006, cacheWrite: null, batchMultiplier: null, sourceUrl: DEEPSEEK, checkedOn: CHECKED },

  // Groq (open-weight): cache hits 50% off, batch 50% off, but the two do NOT stack.
  { id: "groq/gpt-oss-120b", provider: "groq", displayName: "gpt-oss-120b on Groq", size: "flagship", input: 0.33, output: 0.71, cacheRead: 0.165, cacheWrite: null, batchMultiplier: 0.5, batchStacksWithCache: false, sourceUrl: GROQ, checkedOn: CHECKED },
  { id: "groq/gpt-oss-20b", provider: "groq", displayName: "gpt-oss-20b on Groq", size: "small", input: 0.17, output: 0.36, cacheRead: 0.085, cacheWrite: null, batchMultiplier: 0.5, batchStacksWithCache: false, sourceUrl: GROQ, checkedOn: CHECKED },
];

export function getModel(id: string): ModelPrice {
  const model = MODELS.find((m) => m.id === id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}

/** The model a provider offers at a size, or undefined if it has none (e.g. DeepSeek mid). */
export function modelFor(provider: ProviderId, size: ModelSize): ModelPrice | undefined {
  return MODELS.find((m) => m.provider === provider && m.size === size);
}
