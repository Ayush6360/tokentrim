"use client";

import { useState } from "react";
import type { Report } from "@/lib/engine/report";
import { SPEND_BANDS, SPEND_BAND_LABELS, type SaveRequest } from "@/lib/reports/schema";
import type { Workload } from "@/lib/workload";

type State =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "done"; url: string; emailed: boolean }
  | { kind: "error"; message: string };

/** What this form is mainly for, from how big the saving is (matches the callout above it). */
function intentFor(report: Report): SaveRequest["intent"] {
  if (report.saving > 1000) return "call";
  if (report.saving < 50) return "price_alert";
  return "save";
}

const COPY = {
  call: {
    title: "Talk to Meterline",
    body: "Leave your email and we'll send this report, and Meterline will reach out about committed capacity.",
    button: "Send report and book a call",
  },
  price_alert: {
    title: "Get price-drop alerts",
    body: "We'll email you a link to this report and tell you when prices drop for the models you use.",
    button: "Notify me",
  },
  save: {
    title: "Save this report",
    body: "Get a link you can share with your team. The shared page never shows your email or company.",
    button: "Email me the link",
  },
} as const;

const field =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900";

export function SaveReport({ workload, report }: { workload: Workload; report: Report }) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const intent = intentFor(report);
  const copy = COPY[intent];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim() || undefined;
    const body: SaveRequest = {
      email: String(data.get("email") ?? "").trim(),
      company: text("company"),
      role: text("role"),
      spendBand: (text("spendBand") as SaveRequest["spendBand"]) ?? undefined,
      intent,
      workload,
      website: text("website"),
    };
    setState({ kind: "saving" });
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      setState(json.ok ? { kind: "done", url: json.url, emailed: json.emailed } : { kind: "error", message: json.message });
    } catch {
      setState({ kind: "error", message: "Network problem. Please try again." });
    }
  }

  if (state.kind === "done") {
    return (
      <div id="save-report" className="rounded-lg border border-zinc-200 p-4 text-sm dark:border-zinc-800">
        <p className="font-semibold">Saved.</p>
        <p className="mt-1">
          {state.emailed
            ? "We emailed you the link (it can take a minute; check your spam folder if you don't see it). "
            : "We couldn't send the email right now, but your report is saved. "}
          Your shareable report:{" "}
          <a href={state.url} className="break-all font-medium underline underline-offset-2">
            {state.url}
          </a>
        </p>
      </div>
    );
  }

  return (
    <form
      id="save-report"
      onSubmit={submit}
      className="flex scroll-mt-6 flex-col gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
    >
      <div>
        <h3 className="font-medium">{copy.title}</h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{copy.body}</p>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        Work email
        <input name="email" type="email" required autoComplete="email" maxLength={254} className={field} />
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm">
          Company (optional)
          <input name="company" autoComplete="organization" maxLength={100} className={field} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Role (optional)
          <input name="role" autoComplete="organization-title" maxLength={60} className={field} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Monthly AI spend (optional)
          <select name="spendBand" defaultValue="" className={field}>
            <option value="">Prefer not to say</option>
            {SPEND_BANDS.map((b) => (
              <option key={b} value={b}>
                {SPEND_BAND_LABELS[b]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={state.kind === "saving"}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {state.kind === "saving" ? "Saving…" : copy.button}
        </button>
        <p aria-live="polite" className="text-sm text-red-600 dark:text-red-400">
          {state.kind === "error" ? state.message : ""}
        </p>
      </div>
    </form>
  );
}
