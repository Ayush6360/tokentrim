"use client";

import { useState } from "react";
import { MAX_DESCRIPTION_CHARS } from "@/lib/intake/schema";
import type { WorkloadLine } from "@/lib/workload";

type Status =
  { kind: "idle" } | { kind: "loading" } | { kind: "done"; note: string } | { kind: "error"; message: string };

const EXAMPLE =
  "We have a support chatbot on GPT handling about 3,000 conversations a day with a long system prompt, " +
  "and every night we summarise around 1,000 PDFs with Claude Sonnet.";

/**
 * "Describe it in words" box. Sends the text to /api/intake and hands the
 * resulting lines to the form. If anything goes wrong, it says so and the
 * form stays exactly as it was: the manual form is always the fallback.
 */
export function IntakeBox({ onLines }: { onLines: (lines: WorkloadLine[]) => void }) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ kind: "loading" });
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(30_000),
      });
      const data = await res.json();
      if (data.ok) {
        onLines(data.lines);
        setStatus({ kind: "done", note: data.note });
      } else {
        setStatus({
          kind: "error",
          message: data.message ?? "Something went wrong. Please fill in the form directly.",
        });
      }
    } catch {
      setStatus({ kind: "error", message: "We couldn't reach the server. Please fill in the form directly." });
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <label htmlFor="intake" className="font-medium">
        Describe your usage in plain English <span className="font-normal text-zinc-500">(optional)</span>
      </label>
      <textarea
        id="intake"
        rows={3}
        maxLength={MAX_DESCRIPTION_CHARS}
        value={text}
        placeholder={EXAMPLE}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
      />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={status.kind === "loading" || text.trim().length < 10}
          className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {status.kind === "loading" ? "Reading…" : "Fill the form for me"}
        </button>
        <span className="text-xs text-zinc-500">
          {text.length}/{MAX_DESCRIPTION_CHARS}. Replaces the lines below. Sent to an AI model to read; we don&apos;t store it.
        </span>
      </div>
      <p aria-live="polite" className="text-sm">
        {status.kind === "done" && (
          <span className="text-emerald-700 dark:text-emerald-400">
            Done. Values marked <InferredBadge /> are our guesses, so please check them. {status.note}
          </span>
        )}
        {status.kind === "error" && <span className="text-amber-700 dark:text-amber-400">{status.message}</span>}
      </p>
    </form>
  );
}

export function InferredBadge() {
  return (
    <span
      title="Guessed from your description. Edit it to confirm."
      className="ml-1 rounded bg-amber-100 px-1 py-px text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
    >
      inferred
    </span>
  );
}
