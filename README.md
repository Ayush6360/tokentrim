# TokenTrim

**Live:** https://tokentrim-chi-ashen.vercel.app

TokenTrim is a free calculator that tells a team what their LLM API bill *should* cost. You describe your
workload in plain English (or fill in a form), check what it understood, and get a cost breakdown: cheaper
models that still meet your quality need for that task, the pricing levers you're missing (prompt caching,
batch, routing, committed capacity), and your monthly and yearly savings. It's built for founding engineers
and CTOs at small startups whose API bill just jumped, and it doubles as a lead source for Meterline.

**Demo video (1:41):** https://youtu.be/OmGuMf2L8XY

## Screenshots

| Calculator with live results | Shared report (no email or company) |
|---|---|
| ![Home page with the workload form and results](docs/screenshots/home.png) | ![Public shared report](docs/screenshots/shared-report.png) |

| Link preview (Open Graph image) | Mobile |
|---|---|
| ![Generated link preview showing the yearly saving](docs/screenshots/link-preview.png) | ![Mobile layout](docs/screenshots/mobile.png) |

## What it does

1. **Workload input:** several lines, each with model (16 models across OpenAI, Anthropic, Google, Mistral,
   DeepSeek and open-weight models on Groq), requests, tokens, task type, quality need, and the shares that
   drive caching, batch and routing. Saved in the browser, so it survives a reload.
2. **Plain-English intake:** an LLM turns a description into form lines (structured output, validated with zod).
   Guessed values are marked *inferred*, and you review them before any cost is shown. If the AI fails,
   the manual form keeps working.
3. **Cost engine:** deterministic TypeScript, no AI. Levers are applied in a fixed order (model switch → routing
   → caching → batch → commitment) so savings are never double-counted.
4. **Results:** headline numbers, a one-sentence reason per line, the top 3 model options with tier and trade-off,
   a chart of savings by lever, a Meterline callout above $1k/month and an honest "already efficient" message under $50.
5. **Save and email:** email (plus optional company, role, spend band) saves the report in Supabase and sends a link.
6. **Share link:** every saved report gets a public URL with a generated preview image. Personal details are never on it.

## Quick start

```bash
git clone https://github.com/Ayush6360/tokentrim.git
cd tokentrim
npm install
cp .env.example .env.local   # all keys are optional locally
npm run dev                  # http://localhost:3000
```

Checks (the same ones CI runs on every push to `main`):

```bash
npm run lint
npm run typecheck
npm test
```

### Environment variables

Everything works without keys: the AI box says it is off, reports are kept in memory, and no email is sent.

| Variable | Needed for | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Plain-English intake | Free key from Google AI Studio. Default model `gemini-3.5-flash-lite`. |
| `ANTHROPIC_API_KEY` | Intake with Claude instead | Optional. `INTAKE_PROVIDER` / `INTAKE_MODEL` override the choice. |
| `INTAKE_DAILY_BUDGET_USD` | Daily spend cap on the intake key | Default `2`. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Saving reports and leads | Server only. Run `supabase/schema.sql` once. |
| `BREVO_API_KEY`, `EMAIL_SENDER` | Report email | Sender must be verified in Brevo. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Report email (fallback) | Without a domain, Resend only delivers to the account owner. |
| `SITE_URL` | Links in emails and previews | Defaults to the Vercel production URL. |

### Deploy

1. Import the repo into Vercel (or run `vercel link` and `vercel deploy --prod`).
2. Add Supabase from the Vercel Marketplace. It sets `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for you.
   Then run `supabase/schema.sql` in the Supabase SQL editor.
3. Add `GEMINI_API_KEY`, `BREVO_API_KEY` and `EMAIL_SENDER` in the project's environment variables and redeploy.

Lighthouse (mobile, live URL, 2026-12-20): Performance 99, Accessibility 96, Best Practices 100, SEO 100.

## Decisions

1. **The AI only fills in the form; all math is plain code.** Prices, levers and recommendations are
   deterministic and unit-tested. The LLM's one job is turning words into numbers, and the user reviews
   those numbers before anything is calculated. A wrong guess is visible and fixable; a wrong calculation
   hidden inside a model answer would not be.
2. **Savings are computed as one waterfall, not added up.** Each lever is credited on what is left after the
   ones before it, in the order model switch → routing → caching → batch → commitment. Model switches go first
   because caching savings on a model you are about to leave aren't real. A test proves the per-lever savings
   add up exactly to the total.
3. **Quality tiers come from public leaderboard scores, and switches need a 5% saving.** Each model is
   Frontier, Strong or Basic per task type, based on Arena Text and Arena Coding scores (MODEL_TIERS.md).
   The engine only suggests models that meet the user's quality need, and only if they save at least 5%,
   because smaller gains aren't worth a migration and a round of testing. Unranked models go to Basic on purpose.
4. **Gemini's free tier for intake, with Claude as an option.** I couldn't pay for an API key, and a free demo
   shouldn't cost anything to run. The provider is picked from whichever key is set. The trade-off is that
   Google may use free-tier prompts to improve its products, so the intake box tells visitors their text goes
   to an AI model.
5. **Reports and leads live in separate tables.** The public share page reads only the `reports` table, which
   holds the workload. Emails and company names are in `leads`, which the page never touches. That is a
   stronger privacy guarantee than remembering to strip fields before rendering.
6. **Brevo for email instead of Resend.** Resend without a verified domain only delivers to the account owner,
   so evaluators would never get the email. Brevo's free plan can send to anyone from one verified address.
   Resend stays as a fallback, and if sending fails the page still shows the report link.

## Docs

[ARCHITECTURE](ARCHITECTURE.md) · [BUILD_LOG](BUILD_LOG.md) · [TESTS](TESTS.md) · [PROMPTS](PROMPTS.md) ·
[MODEL_TIERS](MODEL_TIERS.md) · [PRICING_SOURCES](PRICING_SOURCES.md) · [GTM](GTM.md) ·
[UNIT_ECONOMICS](UNIT_ECONOMICS.md) · [LANDING_COPY](LANDING_COPY.md) · [METRICS](METRICS.md) ·
[CUSTOMER_CONVERSATIONS](CUSTOMER_CONVERSATIONS.md) · [RETRO](RETRO.md)
