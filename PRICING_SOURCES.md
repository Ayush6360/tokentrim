# Pricing sources

All prices are USD per 1M tokens, standard (non-priority) tier. The numbers live in
`src/lib/pricing/models.ts`. Every row was compared by hand against the page below on the date shown.

| Provider | Source | Checked on | Notes |
|---|---|---|---|
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-17 | Batch 50% off, and the page says it stacks with caching. `cacheWrite` is the 5-minute write price. Haiku 5.5 price is for prompts up to 100k tokens (it costs 5x above that). |
| OpenAI | https://developers.openai.com/api/docs/pricing | 2026-12-17 | Short-context prices (up to 272k input tokens). The "second table at half price" from Day 1 is the **Batch** tab, so batch is 50% off. `cacheWrite` is the 30-minute write price. Discounted "background" windows (30-40% off) are not modelled. |
| Google | https://ai.google.dev/gemini-api/docs/pricing (redirects to aistudio.google.com/docs/pricing) | 2026-12-17 | Batch 50% off. The Gemini 4 family replaced the 3.x models in the Day 1 draft. Gemini 4 uses implicit caching only, with no storage fee. Flash-Lite charges $1 per 1M tokens per hour of cache storage, which is **not** modelled. From 2027-01-12, Gemini 4 cache writes will cost 1.25x input. |
| Mistral | https://docs.mistral.ai/inference/pricing | 2026-12-17 | The page now has a Batch tab: 50% off every model. Only Large 4 lists a cached-input price. |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ | 2026-12-17 | Peak prices. Off-peak is half price (possible extra lever later). `deepseek-flash` is now served by V4.1-Flash at the same price. No batch API. |
| Groq | https://console.groq.com/docs/models, plus https://console.groq.com/docs/batch and https://console.groq.com/docs/prompt-caching | 2026-12-17 | Open-weight gpt-oss models. Llama models are "Contact sales", so they are left out. Cache hits are 50% off and batch is 50% off, but **they do not stack**: batched requests pay the batch rate with no cache discount. |

## Assumptions the engine makes

- **Caching and batch stack** unless the provider says they don't (`batchStacksWithCache: false`, Groq only).
- **Cache writes.** A cache miss on the cacheable prefix is billed at `cacheWrite` when the provider
  charges a write surcharge, otherwise at the normal input price.
- **No cache price means no caching lever** for that model.
- **Short-context prices only.** Long-prompt surcharges (Haiku over 100k tokens, OpenAI over 272k tokens) are not modelled yet.
- **Commit discount** (20% by default) is a flat discount on the final bill. It is a negotiated
  number, not a list price, so the UI should say so.

## How to re-check a row

1. Open the source page.
2. Compare input, output, cache read, cache write and batch for each model.
3. Fix any number that differs in `models.ts`.
4. Update `CHECKED` in `models.ts` and the dates in this table to the day you checked.
