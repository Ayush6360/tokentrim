import { describe, expect, it } from "vitest";
import { z } from "zod";
import { intakeOutputSchema } from "../schema";
import { callerFromEnv } from ".";

describe("callerFromEnv", () => {
  it("is off when no key is set", () => {
    expect(callerFromEnv({})).toBeNull();
  });

  it("uses Gemini when only a Gemini key is set", () => {
    expect(callerFromEnv({ GEMINI_API_KEY: "test" })).toBeTypeOf("function");
  });

  it("uses Anthropic when only an Anthropic key is set", () => {
    expect(callerFromEnv({ ANTHROPIC_API_KEY: "test" })).toBeTypeOf("function");
  });

  it("is off when INTAKE_PROVIDER names a provider without a key", () => {
    expect(callerFromEnv({ INTAKE_PROVIDER: "anthropic", GEMINI_API_KEY: "test" })).toBeNull();
  });
});

describe("JSON schema sent to Gemini", () => {
  it("lists the model ids and allows null for unknown values", () => {
    const schema = JSON.stringify(z.toJSONSchema(intakeOutputSchema));
    expect(schema).toContain("gemini-3.5-flash-lite");
    expect(schema).toContain('"null"');
  });
});
