import { buildReport } from "@/lib/engine/report";
import type { EmailSender } from "./email";
import { saveRequestSchema } from "./schema";
import type { ReportStore } from "./store";

/*
 * Everything POST /api/reports does, without Next.js in it, so it can be tested.
 * Order: validate, honeypot, rate limit, save, then email (best effort).
 */

export type SaveResponse =
  | { status: 200; body: { ok: true; id: string; url: string; emailed: boolean } }
  | { status: 400 | 429 | 500; body: { ok: false; message: string } };

export interface SaveDeps {
  store: ReportStore;
  sendEmail: EmailSender;
  rateLimiter: { allow(key: string): boolean };
  siteUrl: string;
}

export async function handleSaveReport(body: unknown, clientKey: string, deps: SaveDeps): Promise<SaveResponse> {
  const parsed = saveRequestSchema.safeParse(body);
  if (!parsed.success) {
    return { status: 400, body: { ok: false, message: "Please enter a valid email address." } };
  }
  const { workload, website, ...lead } = parsed.data;

  // A filled honeypot means a bot. Pretend it worked so it doesn't retry, but store nothing.
  if (website) return { status: 200, body: { ok: true, id: "", url: "", emailed: false } };

  if (!deps.rateLimiter.allow(clientKey)) {
    return { status: 429, body: { ok: false, message: "Too many saves from here. Please try again in a minute." } };
  }

  // Never keep the "waiting for review" flag in a saved report.
  const toSave = { ...workload, reviewPending: undefined };
  let id: string;
  try {
    id = await deps.store.save(toSave, lead);
  } catch (error) {
    console.error(error);
    return { status: 500, body: { ok: false, message: "We couldn't save the report. Please try again." } };
  }

  const url = `${deps.siteUrl}/r/${id}`;
  let emailed = true;
  try {
    await deps.sendEmail({ to: lead.email, reportUrl: url, monthlySaving: buildReport(toSave).saving });
  } catch (error) {
    console.error(error);
    emailed = false;
  }
  return { status: 200, body: { ok: true, id, url, emailed } };
}
