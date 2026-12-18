import { clamp } from "@/lib/format";
import { GUESSABLE_FIELDS, lineSchema, type GuessableField, type WorkloadLine } from "@/lib/workload";
import type { IntakeLine, IntakeOutput } from "./schema";

/*
 * Turns the LLM's answer into form lines we can trust.
 *
 * The model is never trusted on ranges: every number is clamped to what the
 * form allows, nulls are replaced by sensible defaults, and every value that
 * was guessed or defaulted is marked as inferred so the UI can badge it.
 */

const DEFAULTS = {
  modelId: "gpt-6.2-sol",
  taskType: "chat",
  quality: "good_enough",
  requestsPerMonth: 10_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 300,
  cacheableShare: 0,
  batchableShare: 0,
  routableShare: 0,
} satisfies Record<GuessableField, string | number>;

/** Fields that are picked from a list rather than typed as numbers. */
const CHOICE_FIELDS = new Set<GuessableField>(["modelId", "taskType", "quality"]);

const LIMITS: Record<Exclude<GuessableField, "modelId" | "taskType" | "quality">, number> = {
  requestsPerMonth: 10_000_000_000,
  avgInputTokens: 2_000_000,
  avgOutputTokens: 1_000_000,
  cacheableShare: 1,
  batchableShare: 1,
  routableShare: 1,
};

export const MAX_INTAKE_LINES = 10;

export function toWorkloadLine(input: IntakeLine, id: string): WorkloadLine {
  const inferred = new Set<GuessableField>(input.guessed);
  const line: Record<string, unknown> = { id, label: input.label.trim().slice(0, 80) || "Workload" };

  for (const field of GUESSABLE_FIELDS) {
    const value = input[field];
    if (value === null) {
      line[field] = DEFAULTS[field];
      inferred.add(field);
    } else if (CHOICE_FIELDS.has(field)) {
      line[field] = value;
    } else {
      const max = LIMITS[field as keyof typeof LIMITS];
      const n = clamp(value as number, 0, max);
      // Whole numbers for counts, two decimals for shares.
      line[field] = max === 1 ? Math.round(n * 100) / 100 : Math.round(n);
    }
  }
  line.inferred = GUESSABLE_FIELDS.filter((f) => inferred.has(f));

  // Final safety net: the same schema the form uses.
  return lineSchema.parse(line);
}

export function toWorkloadLines(output: IntakeOutput, makeId: () => string): WorkloadLine[] {
  return output.lines.slice(0, MAX_INTAKE_LINES).map((l) => toWorkloadLine(l, makeId()));
}
