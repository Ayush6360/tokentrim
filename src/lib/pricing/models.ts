import type { ModelPrice, ModelSize, ProviderId } from "./types";

/*
 * Draft price table, USD per 1M tokens.
 *
 * Every row has checkedOn: null until it has been verified by hand on the
 * provider's page. When you verify a row, set checkedOn to the real date and
 * fix any number that differs. PRICING_SOURCES.md explains each source.
 */

const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const OPENAI = "https://developers.openai.com/api/docs/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing/";
const GROQ = "https://console.groq.com/docs/models";

export const MODELS: readonly ModelPrice[] = [
  // Anthropic: batch is 50% off; cacheWrite is the 5-minute cache write price.
  { id: "claude-opus-5-5", provider: "anthropic", displayName: "Claude Opus 5.5", size: "flagship", input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5, batchMultiplier: 0.5, sourceUrl: ANTHROPIC, checkedOn: null },
  { id: "claude-sonnet-5-5", provider: "anthropic", displayName: "Claude Sonnet 5.5", size: "mid", input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5, batchMultiplier: 0.5, sourceUrl: ANTHROPIC, checkedOn: null },
  { id: "claude-haiku-5-5", provider: "anthropic", displayName: "Claude Haiku 5.5", size: "small", input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125, batchMultiplier: 0.5, sourceUrl: ANTHROPIC, checkedOn: null },

  // OpenAI: batch discount not confirmed on the page yet, so null (no batch lever).
  { id: "gpt-6.3-astra", provider: "openai", displayName: "GPT-6.3 Astra", size: "flagship", input: 8, output: 40, cacheRead: 0.4, cacheWrite: null, batchMultiplier: null, sourceUrl: OPENAI, checkedOn: null },
  { id: "gpt-6.2-sol", provider: "openai", displayName: "GPT-6.2 Sol", size: "mid", input: 2, output: 10, cacheRead: 0.1, cacheWrite: null, batchMultiplier: null, sourceUrl: OPENAI, checkedOn: null },
  { id: "gpt-6-luna", provider: "openai", displayName: "GPT-6 Luna", size: "small", input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: null, batchMultiplier: null, sourceUrl: OPENAI, checkedOn: null },

  // Google: batch is 50% off. Cache storage (per hour) is not modelled.
  { id: "gemini-3.1-pro-preview", provider: "google", displayName: "Gemini 3.1 Pro (preview, ≤200k)", size: "flagship", input: 2, output: 12, cacheRead: 0.2, cacheWrite: null, batchMultiplier: 0.5, sourceUrl: GOOGLE, checkedOn: null },
  { id: "gemini-3.5-flash", provider: "google", displayName: "Gemini 3.5 Flash", size: "mid", input: 1.5, output: 9, cacheRead: 0.15, cacheWrite: null, batchMultiplier: 0.5, sourceUrl: GOOGLE, checkedOn: null },
  { id: "gemini-3.1-flash-lite", provider: "google", displayName: "Gemini 3.1 Flash-Lite", size: "small", input: 0.25, output: 1.5, cacheRead: 0.025, cacheWrite: null, batchMultiplier: 0.5, sourceUrl: GOOGLE, checkedOn: null },

  // Mistral: no batch price found on the page.
  { id: "mistral-large-4", provider: "mistral", displayName: "Mistral Large 4", size: "flagship", input: 0.7, output: 2.1, cacheRead: 0.07, cacheWrite: null, batchMultiplier: null, sourceUrl: MISTRAL, checkedOn: null },
  { id: "mistral-small-4", provider: "mistral", displayName: "Mistral Small 4", size: "mid", input: 0.15, output: 0.6, cacheRead: null, cacheWrite: null, batchMultiplier: null, sourceUrl: MISTRAL, checkedOn: null },
  { id: "ministral-3-3b", provider: "mistral", displayName: "Ministral 3 (3B)", size: "small", input: 0.1, output: 0.1, cacheRead: null, cacheWrite: null, batchMultiplier: null, sourceUrl: MISTRAL, checkedOn: null },

  // DeepSeek: peak prices. cacheRead = "input, cache hit". Only two models, so no mid tier.
  { id: "deepseek-v4-pro", provider: "deepseek", displayName: "DeepSeek V4 Pro", size: "flagship", input: 1.32, output: 3.96, cacheRead: 0.044, cacheWrite: null, batchMultiplier: null, sourceUrl: DEEPSEEK, checkedOn: null },
  { id: "deepseek-flash", provider: "deepseek", displayName: "DeepSeek Flash", size: "small", input: 0.3, output: 1.2, cacheRead: 0.006, cacheWrite: null, batchMultiplier: null, sourceUrl: DEEPSEEK, checkedOn: null },

  // Groq (open-weight models): no mid tier. Batch not confirmed yet.
  { id: "groq/gpt-oss-120b", provider: "groq", displayName: "gpt-oss-120b on Groq", size: "flagship", input: 0.33, output: 0.71, cacheRead: null, cacheWrite: null, batchMultiplier: null, sourceUrl: GROQ, checkedOn: null },
  { id: "groq/gpt-oss-20b", provider: "groq", displayName: "gpt-oss-20b on Groq", size: "small", input: 0.17, output: 0.36, cacheRead: null, cacheWrite: null, batchMultiplier: null, sourceUrl: GROQ, checkedOn: null },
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
