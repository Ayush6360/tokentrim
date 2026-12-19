import { RateLimiter } from "@/lib/intake/limits";
import { senderFromEnv } from "@/lib/reports/email";
import { handleSaveReport } from "@/lib/reports/handle";
import { getStore } from "@/lib/reports/store";
import { siteUrl } from "@/lib/site";

// Per IP: 3 saves a minute, 20 a day. In memory, like the intake limits (see ARCHITECTURE.md).
const perMinute = new RateLimiter(3, 60_000);
const perDay = new RateLimiter(20, 24 * 60 * 60_000);
const rateLimiter = { allow: (key: string) => perMinute.allow(key) && perDay.allow(key) };
const sendEmail = senderFromEnv();

const MAX_BODY_BYTES = 50_000;

export async function POST(request: Request) {
  const clientKey = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

  let body: unknown = null;
  try {
    const text = await request.text();
    if (text.length <= MAX_BODY_BYTES) body = JSON.parse(text);
  } catch {
    // handleSaveReport turns a missing or broken body into a 400.
  }

  const result = await handleSaveReport(body, clientKey, {
    store: getStore(),
    sendEmail,
    rateLimiter,
    siteUrl: siteUrl(),
  });
  return Response.json(result.body, { status: result.status });
}
