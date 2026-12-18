import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { IntakeTimeoutError, type ModelCaller } from "../extract";
import { INTAKE_SYSTEM_PROMPT } from "../prompt";
import { intakeOutputSchema } from "../schema";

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
