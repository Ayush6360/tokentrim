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

/** Every number written in the text: "2,000" → 2000, "40k" → 40000, "1.5 million" → 1500000. */
export function numbersIn(text: string): number[] {
  const units: Record<string, number> = { k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, b: 1e9, billion: 1e9 };
  const found: number[] = [];
  for (const m of text.toLowerCase().matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|mn|m|million|b|billion)?\b/g)) {
    const n = Number(m[1].replace(/,/g, "")) * (m[2] ? units[m[2]] : 1);
    if (Number.isFinite(n)) found.push(n);
  }
  return found;
}

/*
 * Monthly volume is the number the model gets wrong most often: it explains the right
 * math and still writes the wrong result (RETRO.md, question 3). We can't redo its math,
 * but we can tell whether the number was written in the text. A volume that equals a
 * stated number, or a stated number per day (x30) or per week (x4.33), is the user's own.
 * Anything else was computed by the model, so it is marked inferred and the user checks it.
 */
export function isStatedVolume(requestsPerMonth: number, text: string): boolean {
  const close = (a: number, b: number) => Math.abs(a - b) <= Math.max(1, b * 0.01);
  return numbersIn(text).some(
    (n) => close(requestsPerMonth, n) || close(requestsPerMonth, n * 30) || close(requestsPerMonth, n * 4.33),
  );
}

export function toWorkloadLines(output: IntakeOutput, makeId: () => string, description?: string): WorkloadLine[] {
  return output.lines.slice(0, MAX_INTAKE_LINES).map((l) => {
    const line = toWorkloadLine(l, makeId());
    const inferred = line.inferred ?? [];
    if (description !== undefined && !inferred.includes("requestsPerMonth") && !isStatedVolume(line.requestsPerMonth, description)) {
      line.inferred = GUESSABLE_FIELDS.filter((f) => f === "requestsPerMonth" || inferred.includes(f));
    }
    return line;
  });
}
