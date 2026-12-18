import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { MODELS } from "@/lib/pricing/models";
import type { WorkloadLine } from "@/lib/workload";
import { INTAKE_SYSTEM_PROMPT } from "./prompt";
import { intakeOutputSchema, type IntakeOutput } from "./schema";
import { toWorkloadLines } from "./toWorkload";

/*
 * One LLM call: description in, form lines out.
 *
 * The call itself is behind a small `ModelCaller` interface. In production it
 * is the Anthropic SDK; in tests it is a fake that returns whatever the test
 * needs (good output, junk, a timeout), so tests never spend money.
 *
 * Every failure becomes a plain `reason` code. The UI shows a friendly message
 * and the manual form keeps working: that is the fallback.
 */

export type IntakeFailure = "timeout" | "refused" | "invalid_output" | "no_workload" | "provider_error";

export type IntakeResult =
  | { ok: true; lines: WorkloadLine[]; note: string; costUsd: number }
  | { ok: false; reason: IntakeFailure; costUsd: number };

export interface ModelReply {
  output: IntakeOutput | null;
  stopReason: string | null;
  model: string;
  inputTokens: number;
  outputTokens: number;
}

export type ModelCaller = (text: string) => Promise<ModelReply>;

/** Thrown by a caller when the request took too long. */
export class IntakeTimeoutError extends Error {}

/** Cost of one call, priced from our own table (conservative fallback for unknown models). */
export function callCostUsd(reply: Pick<ModelReply, "model" | "inputTokens" | "outputTokens">): number {
  const price = MODELS.find((m) => m.id === reply.model) ?? { input: 10, output: 50 };
  return (reply.inputTokens * price.input + reply.outputTokens * price.output) / 1_000_000;
}

export async function extractWorkload(
  text: string,
  call: ModelCaller,
  makeId: () => string,
): Promise<IntakeResult> {
  let reply: ModelReply;
  try {
    reply = await call(text);
  } catch (error) {
    return { ok: false, reason: error instanceof IntakeTimeoutError ? "timeout" : "provider_error", costUsd: 0 };
  }

  const costUsd = callCostUsd(reply);
  if (reply.stopReason === "refusal") return { ok: false, reason: "refused", costUsd };

  // Check the model's JSON ourselves too: structured outputs make bad JSON rare, not impossible.
  const parsed = intakeOutputSchema.safeParse(reply.output);
  if (reply.stopReason === "max_tokens" || !parsed.success) {
    return { ok: false, reason: "invalid_output", costUsd };
  }
  if (parsed.data.lines.length === 0) return { ok: false, reason: "no_workload", costUsd };

  try {
    return { ok: true, lines: toWorkloadLines(parsed.data, makeId), note: parsed.data.note, costUsd };
  } catch {
    return { ok: false, reason: "invalid_output", costUsd };
  }
}

/** The real caller: Claude with structured outputs, a hard timeout and no automatic retries. */
export function anthropicCaller(options: { model: string; timeoutMs: number }): ModelCaller {
  const client = new Anthropic({ timeout: options.timeoutMs, maxRetries: 0 });

  return async (text) => {
    try {
      const response = await client.beta.messages.parse({
        model: options.model,
        max_tokens: 4000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default", // if the model declines, the API retries on a suitable fallback model
        output_config: { effort: "low", format: betaZodOutputFormat(intakeOutputSchema) },
        system: INTAKE_SYSTEM_PROMPT,
        messages: [{ role: "user", content: `<description>\n${text}\n</description>` }],
      });
      return {
        output: response.parsed_output ?? null,
        stopReason: response.stop_reason,
        model: response.model,
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      };
    } catch (error) {
      if (error instanceof Anthropic.APIConnectionTimeoutError) throw new IntakeTimeoutError();
      throw error;
    }
  };
}
