import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { IntakeTimeoutError, type ModelCaller } from "../extract";
import { INTAKE_SYSTEM_PROMPT } from "../prompt";
import { intakeOutputSchema, type IntakeOutput } from "../schema";

/*
 * Gemini caller. Gemini 3.5 Flash-Lite has a free tier (Google AI Studio key,
 * no card), which is why it is the default provider. Same contract as the
 * Claude caller: JSON that follows our schema and a hard timeout.
 */

// Gemini takes a plain JSON Schema; zod builds it from the same schema we validate with.
const responseJsonSchema: Record<string, unknown> = { ...z.toJSONSchema(intakeOutputSchema) };
delete responseJsonSchema.$schema;

const BLOCKED = new Set(["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "RECITATION"]);

export function geminiCaller(options: { apiKey: string; model: string; timeoutMs: number }): ModelCaller {
  const ai = new GoogleGenAI({ apiKey: options.apiKey });

  return async (text) => {
    const signal = AbortSignal.timeout(options.timeoutMs);
    let response;
    try {
      response = await ai.models.generateContent({
        model: options.model,
        contents: `<description>\n${text}\n</description>`,
        config: {
          systemInstruction: INTAKE_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseJsonSchema,
          maxOutputTokens: 4000,
          abortSignal: signal,
        },
      });
    } catch (error) {
      if (signal.aborted) throw new IntakeTimeoutError();
      throw error;
    }

    const finish = response.candidates?.[0]?.finishReason;
    const blocked = Boolean(response.promptFeedback?.blockReason) || (finish !== undefined && BLOCKED.has(finish));
    let output: IntakeOutput | null = null;
    try {
      output = response.text ? (JSON.parse(response.text) as IntakeOutput) : null;
    } catch {
      output = null; // extractWorkload reports this as invalid_output
    }

    const usage = response.usageMetadata;
    return {
      output,
      stopReason: blocked ? "refusal" : finish === "MAX_TOKENS" ? "max_tokens" : "end_turn",
      model: options.model,
      inputTokens: usage?.promptTokenCount ?? 0,
      // Thinking tokens are billed as output on Gemini.
      outputTokens: (usage?.candidatesTokenCount ?? 0) + (usage?.thoughtsTokenCount ?? 0),
    };
  };
}
