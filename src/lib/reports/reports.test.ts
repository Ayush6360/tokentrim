import { describe, expect, it, vi } from "vitest";
import { EXAMPLE_WORKLOAD } from "@/lib/workload";
import { brevoSender, reportEmailHtml } from "./email";
import { handleSaveReport, type SaveDeps } from "./handle";
import { REPORT_ID_PATTERN, memoryStore, newReportId } from "./store";

const allowAll = { allow: () => true };

function deps(overrides: Partial<SaveDeps> = {}) {
  const store = memoryStore();
  const sendEmail = vi.fn(async () => {});
  return { store, sendEmail, all: { store, sendEmail, rateLimiter: allowAll, siteUrl: "https://t.test", ...overrides } };
}

const good = { email: "a@b.co", company: "Acme", role: "CTO", intent: "save", workload: EXAMPLE_WORKLOAD };

describe("handleSaveReport", () => {
  it("saves the workload and the lead separately, and emails the link", async () => {
    const { store, sendEmail, all } = deps();
    const res = await handleSaveReport(good, "ip", all);
    expect(res.status).toBe(200);
    if (!res.body.ok) throw new Error("expected ok");
    expect(res.body.url).toBe(`https://t.test/r/${res.body.id}`);
    expect(res.body.emailed).toBe(true);

    // The public side holds only the workload: no email or company anywhere in it.
    const saved = await store.get(res.body.id);
    expect(JSON.stringify(saved)).not.toMatch(/a@b\.co|Acme|CTO/);
    expect(saved?.lines).toHaveLength(EXAMPLE_WORKLOAD.lines.length);
    expect(store.leads[0]).toEqual({
      reportId: res.body.id,
      lead: { email: "a@b.co", company: "Acme", role: "CTO", intent: "save" },
    });
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({ to: "a@b.co", reportUrl: res.body.url }));
  });

  it("rejects a bad email without saving", async () => {
    const { store, all } = deps();
    const res = await handleSaveReport({ ...good, email: "nope" }, "ip", all);
    expect(res.status).toBe(400);
    expect(store.leads).toHaveLength(0);
  });

  it("gives bots that fill the honeypot a fake success and stores nothing", async () => {
    const { store, sendEmail, all } = deps();
    const res = await handleSaveReport({ ...good, website: "spam.example" }, "ip", all);
    expect(res.status).toBe(200);
    expect(store.leads).toHaveLength(0);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rate limits", async () => {
    const { all } = deps({ rateLimiter: { allow: () => false } });
    expect((await handleSaveReport(good, "ip", all)).status).toBe(429);
  });

  it("still returns the link when the email fails", async () => {
    const { all } = deps({
      sendEmail: async () => {
        throw new Error("down");
      },
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await handleSaveReport(good, "ip", all);
    expect(res.status).toBe(200);
    expect(res.body.ok && res.body.emailed).toBe(false);
  });

  it("returns 500 when the store fails", async () => {
    const { all } = deps({
      store: {
        save: async () => {
          throw new Error("db down");
        },
        get: async () => null,
      },
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await handleSaveReport(good, "ip", all)).status).toBe(500);
  });

  it("drops the review flag before saving", async () => {
    const { store, all } = deps();
    const res = await handleSaveReport({ ...good, workload: { ...EXAMPLE_WORKLOAD, reviewPending: true } }, "ip", all);
    if (!res.body.ok) throw new Error("expected ok");
    expect((await store.get(res.body.id))?.reviewPending).toBeUndefined();
  });
});

describe("report ids and email", () => {
  it("makes short random ids that match the route pattern", () => {
    const ids = new Set(Array.from({ length: 200 }, newReportId));
    expect(ids.size).toBe(200);
    for (const id of ids) expect(id).toMatch(REPORT_ID_PATTERN);
  });

  it("writes an honest email for small savings", () => {
    expect(reportEmailHtml({ to: "a@b.co", reportUrl: "https://t.test/r/x", monthlySaving: 10 })).toContain(
      "already efficient",
    );
    expect(reportEmailHtml({ to: "a@b.co", reportUrl: "https://t.test/r/x", monthlySaving: 500 })).toContain("$500");
  });
});

describe("brevoSender", () => {
  it("posts the email to Brevo with the verified sender", async () => {
    const fetchImpl = vi.fn(async () => new Response("{}", { status: 201 }));
    await brevoSender("k", "me@x.co", fetchImpl as unknown as typeof fetch)({
      to: "a@b.co",
      reportUrl: "https://t.test/r/x",
      monthlySaving: 500,
    });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    const body = JSON.parse(String(init.body));
    expect(body.sender.email).toBe("me@x.co");
    expect(body.to).toEqual([{ email: "a@b.co" }]);
  });

  it("throws when Brevo refuses, so the page can say the email failed", async () => {
    const fetchImpl = async () => new Response("bad sender", { status: 400 });
    await expect(
      brevoSender("k", "me@x.co", fetchImpl as typeof fetch)({ to: "a@b.co", reportUrl: "u", monthlySaving: 1 }),
    ).rejects.toThrow(/400/);
  });
});
