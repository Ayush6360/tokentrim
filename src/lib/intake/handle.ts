import { extractWorkload, type IntakeFailure, type ModelCaller } from "./extract";
import type { DailySpendCap } from "./limits";
import { intakeRequestSchema } from "./schema";
import type { WorkloadLine } from "@/lib/workload";

/*
 * Everything /api/intake does, without Next.js in it, so it can be unit tested.
 * Checks run cheapest first: is the feature on, is the input valid, is this
 * client over its limit, is today's budget used up. Only then do we pay for an LLM call.
 */

export type IntakeErrorCode = IntakeFailure | "not_configured" | "bad_request" | "rate_limited" | "budget_exhausted";

export type IntakeResponse =
  | { status: 200; body: { ok: true; lines: WorkloadLine[]; note: string } }
  | { status: 400 | 422 | 429 | 502 | 503 | 504; body: { ok: false; error: IntakeErrorCode; message: string } };

export const ERROR_MESSAGES: Record<IntakeErrorCode, string> = {
  not_configured: "Describing your usage in words isn't switched on here. Please fill in the form instead.",
  bad_request: "Please describe your usage in a sentence or two (up to 2,000 characters).",
  rate_limited: "That's a lot of requests in a short time. Please wait a minute, or fill in the form directly.",
  budget_exhausted: "We've hit today's limit for reading descriptions. Please fill in the form directly.",
  timeout: "That took too long. Please try again, or fill in the form directly.",
  refused: "We couldn't read that description. Please fill in the form directly.",
  invalid_output: "We couldn't turn that into numbers. Try adding volumes and models, or fill in the form.",
  no_workload: "We couldn't find an LLM workload in that. Try mentioning what you use the model for and how often.",
  provider_error: "The AI service had a problem. Please try again, or fill in the form directly.",
};

const STATUS: Record<IntakeErrorCode, 400 | 422 | 429 | 502 | 503 | 504> = {
  not_configured: 503,
  bad_request: 400,
  rate_limited: 429,
  budget_exhausted: 503,
  timeout: 504,
  refused: 422,
  invalid_output: 502,
  no_workload: 422,
  provider_error: 502,
};

function fail(error: IntakeErrorCode): IntakeResponse {
  return { status: STATUS[error], body: { ok: false, error, message: ERROR_MESSAGES[error] } };
}

export interface IntakeDeps {
  caller: ModelCaller | null; // null when no API credentials are configured
  rateLimiter: { allow(key: string): boolean };
  spendCap: DailySpendCap;
  makeId: () => string;
}

export async function handleIntake(body: unknown, clientKey: string, deps: IntakeDeps): Promise<IntakeResponse> {
  if (!deps.caller) return fail("not_configured");

  const request = intakeRequestSchema.safeParse(body);
  if (!request.success) return fail("bad_request");

  if (!deps.rateLimiter.allow(clientKey)) return fail("rate_limited");
  if (!deps.spendCap.canSpend()) return fail("budget_exhausted");

  const result = await extractWorkload(request.data.text, deps.caller, deps.makeId);
  deps.spendCap.record(result.costUsd);

  if (!result.ok) return fail(result.reason);
  return { status: 200, body: { ok: true, lines: result.lines, note: result.note } };
}
