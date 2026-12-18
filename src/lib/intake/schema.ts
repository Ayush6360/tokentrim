import { z } from "zod";
import { MODELS } from "@/lib/pricing/models";
import { QUALITY_LEVELS, TASK_TYPES } from "@/lib/quality/tiers";
import { GUESSABLE_FIELDS } from "@/lib/workload";

/*
 * What we ask the LLM to return when it reads a plain-English description.
 *
 * Two schemas, on purpose:
 * - IntakeOutput is what the model must produce. It is sent to the API as a
 *   structured-output schema, so the reply is always valid JSON of this shape.
 *   It has no min/max rules (those are checked afterwards, by us).
 * - The workload schema in workload.ts is the strict one. Everything the model
 *   returns is clamped and checked against it before it reaches the form.
 */

export const MODEL_IDS = MODELS.map((m) => m.id) as [string, ...string[]];

export const intakeLineSchema = z.object({
  label: z.string().describe("Short name for this workload, e.g. 'Support chatbot'"),
  modelId: z
    .enum(MODEL_IDS)
    .nullable()
    .describe("Closest model from the list, or null if the description gives no hint"),
  taskType: z
    .enum(TASK_TYPES)
    .nullable()
    .describe(
      "What the workload does: chat, extraction (incl. classification/tagging), summarisation, code, rag, agentic",
    ),
  quality: z
    .enum(QUALITY_LEVELS)
    .nullable()
    .describe("frontier if they say quality is critical, cheapest if they say cost matters most, else null"),
  requestsPerMonth: z.number().nullable().describe("Requests per month, or null if unknown"),
  avgInputTokens: z.number().nullable().describe("Average input tokens per request, or null if unknown"),
  avgOutputTokens: z.number().nullable().describe("Average output tokens per request, or null if unknown"),
  cacheableShare: z.number().nullable().describe("0-1 share of input that repeats every request, or null"),
  batchableShare: z.number().nullable().describe("0-1 share of requests that can wait 24h, or null"),
  routableShare: z.number().nullable().describe("0-1 share of requests simple enough for a small model, or null"),
  guessed: z
    .array(z.enum(GUESSABLE_FIELDS))
    .describe("Fields you estimated rather than read directly from the description"),
});

export const intakeOutputSchema = z.object({
  lines: z.array(intakeLineSchema).describe("One entry per distinct workload; empty if none is described"),
  note: z.string().describe("One short sentence for the user about what you assumed, or an empty string"),
});

export type IntakeLine = z.infer<typeof intakeLineSchema>;
export type IntakeOutput = z.infer<typeof intakeOutputSchema>;

/** What the browser sends to /api/intake. */
export const MAX_DESCRIPTION_CHARS = 2000;
export const intakeRequestSchema = z.object({
  text: z.string().trim().min(10, "Please describe your usage in a sentence or two.").max(MAX_DESCRIPTION_CHARS),
});
