import { anthropicCaller } from "@/lib/intake/extract";
import { handleIntake } from "@/lib/intake/handle";
import { DailySpendCap, RateLimiter } from "@/lib/intake/limits";

// Module scope: these live as long as the server instance does.
const perMinute = new RateLimiter(5, 60_000);
const perDay = new RateLimiter(30, 24 * 60 * 60_000);
const spendCap = new DailySpendCap(Number(process.env.INTAKE_DAILY_BUDGET_USD ?? 2));

const hasCredentials = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
const caller = hasCredentials
  ? anthropicCaller({ model: process.env.INTAKE_MODEL ?? "claude-opus-5-5", timeoutMs: 20_000 })
  : null;

// Both windows must allow the call. Checking per-minute first means a fast burst
// is rejected without using up the client's daily allowance.
const rateLimiter = {
  allow: (key: string) => perMinute.allow(key) && perDay.allow(key),
};

export async function POST(request: Request) {
  const clientKey = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    // handleIntake turns a missing body into a 400.
  }

  const result = await handleIntake(body, clientKey, {
    caller,
    rateLimiter,
    spendCap,
    makeId: () => crypto.randomUUID(),
  });
  return Response.json(result.body, { status: result.status });
}
