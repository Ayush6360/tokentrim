/*
 * Quality tiers per task type. MODEL_TIERS.md explains every number here.
 *
 * Each model gets a public benchmark score: the Arena (LMArena) Text
 * leaderboard for language tasks, and its Coding category for code and
 * agentic work. Fixed thresholds turn scores into three tiers. A user's
 * quality requirement then says which tiers are acceptable for a task.
 * All of this is plain data and code, so recommendations are repeatable.
 */

export const TASK_TYPES = ["chat", "extraction", "summarisation", "code", "rag", "agentic"] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  extraction: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY_LEVELS = ["frontier", "good_enough", "cheapest"] as const;
export type QualityLevel = (typeof QUALITY_LEVELS)[number];

export const QUALITY_LABELS: Record<QualityLevel, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

/** 1 = frontier, 2 = strong, 3 = basic. */
export type Tier = 1 | 2 | 3;
export const TIER_LABELS: Record<Tier, string> = { 1: "Frontier", 2: "Strong", 3: "Basic" };

export const ARENA_CHECKED = "2026-12-19";
export const ARENA_TEXT_URL = "https://arena.ai/leaderboard/chat/text";
export const ARENA_CODING_URL = "https://arena.ai/leaderboard/chat/text/coding";

/**
 * Arena scores (text overall, coding), read on ARENA_CHECKED.
 * null = the model is not on the leaderboard; it is placed in the basic tier (see MODEL_TIERS.md).
 */
export const ARENA_SCORES: Record<string, { text: number | null; coding: number | null }> = {
  "gpt-6.3-astra": { text: 1550, coding: 1575 },
  "gemini-4-carbon": { text: 1527, coding: 1555 },
  "claude-opus-5-5": { text: 1504, coding: 1543 },
  "gemini-4-hydrogen": { text: 1494, coding: 1516 },
  "claude-sonnet-5-5": { text: 1473, coding: 1516 },
  "gpt-6.2-sol": { text: 1465, coding: 1516 },
  "deepseek-v4-pro": { text: 1458, coding: 1501 },
  "gemini-3.5-flash-lite": { text: 1455, coding: 1502 },
  "gpt-6-luna": { text: 1441, coding: 1500 },
  "deepseek-flash": { text: 1436, coding: 1484 },
  "mistral-large-4": { text: 1423, coding: 1488 },
  "claude-haiku-5-5": { text: 1422, coding: 1489 },
  "groq/gpt-oss-120b": { text: 1352, coding: 1389 },
  "groq/gpt-oss-20b": { text: 1317, coding: 1368 },
  "mistral-small-4": { text: null, coding: null },
  "ministral-3-3b": { text: null, coding: null },
};

/** Which leaderboard decides the tier for each task. */
const USES_CODING: Record<TaskType, boolean> = {
  chat: false,
  extraction: false,
  summarisation: false,
  rag: false,
  code: true,
  agentic: true,
};

/** Minimum score for tier 1 and tier 2 on each board. Judgment calls, explained in MODEL_TIERS.md. */
const THRESHOLDS = {
  text: { frontier: 1500, strong: 1450 },
  coding: { frontier: 1540, strong: 1500 },
};

export function benchmarkScore(modelId: string, task: TaskType): number | null {
  const scores = ARENA_SCORES[modelId];
  if (!scores) return null;
  return USES_CODING[task] ? scores.coding : scores.text;
}

export function benchmarkName(task: TaskType): string {
  return USES_CODING[task] ? "Arena Coding" : "Arena Text";
}

export function tierFor(modelId: string, task: TaskType): Tier {
  const score = benchmarkScore(modelId, task);
  if (score === null) return 3;
  const t = USES_CODING[task] ? THRESHOLDS.coding : THRESHOLDS.text;
  if (score >= t.frontier) return 1;
  if (score >= t.strong) return 2;
  return 3;
}

/**
 * Lowest tier the user will accept. "Cheapest that works" still asks for a
 * strong model on tasks where weak models fail badly (code, agents, RAG).
 */
export function requiredTier(quality: QualityLevel, task: TaskType): Tier {
  if (quality === "frontier") return 1;
  if (quality === "good_enough") return 2;
  return task === "code" || task === "agentic" || task === "rag" ? 2 : 3;
}

export function meetsRequirement(modelId: string, task: TaskType, quality: QualityLevel): boolean {
  return tierFor(modelId, task) <= requiredTier(quality, task);
}
