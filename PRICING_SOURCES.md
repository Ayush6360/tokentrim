# Pricing sources

All prices are USD per 1M tokens, standard (non-priority) tier. The numbers live in
`src/lib/pricing/models.ts`. A row counts as verified only when its `checkedOn` is set
to the date someone opened the page below and compared every number.

| Provider | Source | Checked on | Notes |
|---|---|---|---|
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | _not yet_ | Batch 50% off. `cacheWrite` uses the 5-minute cache write price. Haiku price is for prompts up to 100k tokens. |
| OpenAI | https://developers.openai.com/api/docs/pricing (models: https://developers.openai.com/api/docs/models/compare) | _not yet_ | The page shows two Standard tables, one at half these rates, without clear labels. The pricing page lists GPT-6.2 Astra while compare lists 6.3. Batch discount not confirmed, so no batch lever for now. |
| Google | https://ai.google.dev/gemini-api/docs/pricing | _not yet_ | Batch 50% off. Pro price is the ≤200k-token prompt tier. Cache storage is billed per hour and is **not** modelled. |
| Mistral | https://docs.mistral.ai/inference/pricing | _not yet_ | No batch price found. Only Large 4 lists a cached-input price. |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ | _not yet_ | Peak prices. Off-peak is half price (possible extra lever later). Cache hit price used as `cacheRead`; caching is automatic, no write surcharge. |
| Groq | https://console.groq.com/docs/models | _not yet_ | Open-weight gpt-oss models. Llama models are "Contact sales", so they are left out. Batch not confirmed. |

## Assumptions the engine makes

- **Caching and batch stack.** A batched request that hits the cache gets both discounts.
- **Cache writes.** A cache miss on the cacheable prefix is billed at `cacheWrite` when the provider
  charges a write surcharge, otherwise at the normal input price.
- **No cache price means no caching lever** for that model, even if the provider caches silently.
- **Commit discount** (20% by default) is a flat discount on the final bill. It is a negotiated
  number, not a list price, so the UI should say so.

## How to verify a row

1. Open the source page.
2. Compare input, output, cache read, cache write and batch for each model.
3. Fix any number that differs in `models.ts`.
4. Set `checkedOn` on those rows and the date in this table to the day you checked.
