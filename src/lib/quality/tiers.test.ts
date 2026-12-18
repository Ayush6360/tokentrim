import { describe, expect, it } from "vitest";
import { MODELS } from "@/lib/pricing/models";
import { ARENA_SCORES, QUALITY_LEVELS, TASK_TYPES, meetsRequirement, requiredTier, tierFor } from "./tiers";

describe("quality tiers", () => {
  it("has a benchmark entry (score or explicit null) for every model in the price table", () => {
    for (const m of MODELS) expect(ARENA_SCORES).toHaveProperty([m.id]);
  });

  it("puts unranked models in the basic tier", () => {
    expect(tierFor("ministral-3-3b", "chat")).toBe(3);
  });

  it("uses the coding board for code and agentic tasks", () => {
    // Gemini 3.5 Flash-Lite: 1455 text (strong), 1502 coding (strong); GPT-6 Luna: 1441 text (basic), 1500 coding (strong).
    expect(tierFor("gpt-6-luna", "chat")).toBe(3);
    expect(tierFor("gpt-6-luna", "code")).toBe(2);
  });

  it("asks more for harder tasks under 'cheapest that works'", () => {
    expect(requiredTier("cheapest", "extraction")).toBe(3);
    expect(requiredTier("cheapest", "agentic")).toBe(2);
  });

  it("always leaves at least one model for every task and quality level", () => {
    for (const task of TASK_TYPES)
      for (const q of QUALITY_LEVELS) expect(MODELS.some((m) => meetsRequirement(m.id, task, q))).toBe(true);
  });
});
