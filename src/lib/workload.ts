import { z } from "zod";
import { MODELS } from "@/lib/pricing/models";

/*
 * The shape of what a user types into the form, and how we check it.
 *
 * The form is saved in the browser (localStorage). Anything read back from
 * there could be old, broken or hand-edited, so it goes through zod first.
 * If it doesn't pass, we fall back to the example workload instead of crashing.
 */

const share = z.number().min(0).max(1);

/** Form fields that the plain-English intake can fill in by guessing. */
export const GUESSABLE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "cacheableShare",
  "batchableShare",
  "routableShare",
] as const;
export type GuessableField = (typeof GUESSABLE_FIELDS)[number];

export const lineSchema = z.object({
  id: z.string().min(1),
  label: z.string().max(80),
  modelId: z.string().refine((id) => MODELS.some((m) => m.id === id), "Unknown model"),
  requestsPerMonth: z.number().min(0).max(10_000_000_000),
  avgInputTokens: z.number().min(0).max(2_000_000),
  avgOutputTokens: z.number().min(0).max(1_000_000),
  /** Share of input tokens that repeat on every request (system prompt, shared docs). */
  cacheableShare: share,
  /** Share of requests that can wait up to 24h for the batch API. */
  batchableShare: share,
  /** Share of requests simple enough for the provider's small model. */
  routableShare: share,
  /** Fields filled in by a guess (plain-English intake), shown with an "inferred" badge until edited. */
  inferred: z.array(z.enum(GUESSABLE_FIELDS)).optional(),
});

export const settingsSchema = z.object({
  /** Suggest moving the main traffic one tier down at the same provider. Off by default: it can cost quality. */
  allowDowngrade: z.boolean(),
  /** Include a 20% committed-spend discount. It must be negotiated, so it is opt-in. */
  commitDiscount: z.boolean(),
  /** Usage multiplier for "what if we grow?" (1 = today). */
  growth: z.number().min(0.5).max(5),
});

export const workloadSchema = z.object({
  version: z.literal(1),
  lines: z.array(lineSchema).min(1).max(20),
  settings: settingsSchema,
});

export type WorkloadLine = z.infer<typeof lineSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type Workload = z.infer<typeof workloadSchema>;

export const EXAMPLE_WORKLOAD: Workload = {
  version: 1,
  lines: [
    {
      id: "support-bot",
      label: "Support chatbot",
      modelId: "gpt-6.2-sol",
      requestsPerMonth: 200_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 300,
      cacheableShare: 0.6,
      batchableShare: 0,
      routableShare: 0.4,
    },
    {
      id: "doc-summaries",
      label: "Nightly document summaries",
      modelId: "claude-sonnet-5-5",
      requestsPerMonth: 30_000,
      avgInputTokens: 8_000,
      avgOutputTokens: 600,
      cacheableShare: 0.2,
      batchableShare: 1,
      routableShare: 0,
    },
  ],
  settings: { allowDowngrade: false, commitDiscount: false, growth: 1 },
};

/** Read a saved workload. Anything missing or invalid gives the example workload. */
export function parseWorkload(raw: string | null): Workload {
  if (!raw) return EXAMPLE_WORKLOAD;
  try {
    const result = workloadSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : EXAMPLE_WORKLOAD;
  } catch {
    return EXAMPLE_WORKLOAD;
  }
}

export function newLine(id: string): WorkloadLine {
  return {
    id,
    label: "New workload",
    modelId: "gpt-6.2-sol",
    requestsPerMonth: 10_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 200,
    cacheableShare: 0,
    batchableShare: 0,
    routableShare: 0,
  };
}
