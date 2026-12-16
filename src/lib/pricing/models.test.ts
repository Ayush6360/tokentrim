import { describe, expect, it } from "vitest";
import { MODELS, getModel, modelFor } from "./models";

describe("price table", () => {
  it("has unique ids", () => {
    expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
  });

  it("has at most one model per provider and size", () => {
    const keys = MODELS.map((m) => `${m.provider}:${m.size}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("covers all 6 providers with a flagship and a small model", () => {
    for (const p of ["openai", "anthropic", "google", "mistral", "deepseek", "groq"] as const) {
      expect(modelFor(p, "flagship")).toBeDefined();
      expect(modelFor(p, "small")).toBeDefined();
    }
  });

  it("never prices a cache hit or batch above the normal input price", () => {
    for (const m of MODELS) {
      expect(m.input).toBeGreaterThan(0);
      expect(m.output).toBeGreaterThan(0);
      if (m.cacheRead !== null) expect(m.cacheRead).toBeLessThan(m.input);
      if (m.batchMultiplier !== null) {
        expect(m.batchMultiplier).toBeGreaterThan(0);
        expect(m.batchMultiplier).toBeLessThan(1);
      }
    }
  });

  it("uses a real YYYY-MM-DD date once a row is verified", () => {
    for (const m of MODELS) {
      if (m.checkedOn !== null) expect(m.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("throws on an unknown model id", () => {
    expect(() => getModel("nope")).toThrow();
  });
});
