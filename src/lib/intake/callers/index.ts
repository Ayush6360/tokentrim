import type { ModelCaller } from "../extract";
import { anthropicCaller } from "./anthropic";
import { geminiCaller } from "./gemini";

export type IntakeProvider = "gemini" | "anthropic";

const TIMEOUT_MS = 20_000;
const DEFAULT_MODEL: Record<IntakeProvider, string> = {
  gemini: "gemini-3.5-flash-lite", // free tier available
  anthropic: "claude-opus-5-5",
};

/**
 * Picks the provider from the environment. INTAKE_PROVIDER wins if set;
 * otherwise whichever key is present, Gemini first. No key: null, and the
 * intake box says it is switched off while the manual form keeps working.
 */
export function callerFromEnv(env: Record<string, string | undefined>): ModelCaller | null {
  const geminiKey = env.GEMINI_API_KEY;
  const hasAnthropic = Boolean(env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN);

  const provider: IntakeProvider | null =
    env.INTAKE_PROVIDER === "gemini" || env.INTAKE_PROVIDER === "anthropic"
      ? env.INTAKE_PROVIDER
      : geminiKey
        ? "gemini"
        : hasAnthropic
          ? "anthropic"
          : null;

  const model = env.INTAKE_MODEL || (provider ? DEFAULT_MODEL[provider] : "");
  if (provider === "gemini" && geminiKey) return geminiCaller({ apiKey: geminiKey, model, timeoutMs: TIMEOUT_MS });
  if (provider === "anthropic" && hasAnthropic) return anthropicCaller({ model, timeoutMs: TIMEOUT_MS });
  return null;
}
