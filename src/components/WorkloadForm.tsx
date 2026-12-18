"use client";

import { MODELS } from "@/lib/pricing/models";
import type { ProviderId } from "@/lib/pricing/types";
import { clamp } from "@/lib/format";
import { QUALITY_LABELS, QUALITY_LEVELS, TASK_LABELS, TASK_TYPES } from "@/lib/quality/tiers";
import type { GuessableField, Settings, WorkloadLine } from "@/lib/workload";
import { InferredBadge } from "./IntakeBox";

const PROVIDER_NAMES: Record<ProviderId, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open-weight)",
};

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900";

interface Props {
  lines: WorkloadLine[];
  settings: Settings;
  onLineChange: (line: WorkloadLine) => void;
  onAddLine: () => void;
  onRemoveLine: (id: string) => void;
  onSettingsChange: (settings: Settings) => void;
  onReset: () => void;
}

function NumberField(props: {
  label: string;
  inferred?: boolean;
  hint?: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
      <span>
        {props.label}
        {props.inferred && <InferredBadge />}
      </span>
      <input
        type="number"
        min={0}
        max={props.max}
        inputMode="numeric"
        className={inputClass}
        value={props.value}
        onChange={(e) => props.onChange(clamp(Number(e.target.value), 0, props.max))}
      />
      {props.hint && <span className="font-normal text-zinc-500">{props.hint}</span>}
    </label>
  );
}

/** A 0-1 share shown to the user as 0-100%. */
function ShareField(props: {
  label: string;
  inferred?: boolean;
  hint: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <NumberField
      label={`${props.label} (%)`}
      inferred={props.inferred}
      hint={props.hint}
      value={Math.round(props.value * 100)}
      max={100}
      onChange={(pct) => props.onChange(pct / 100)}
    />
  );
}

export function WorkloadForm(props: Props) {
  const { lines, settings } = props;

  return (
    <section aria-labelledby="workload-heading" className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 id="workload-heading" className="text-lg font-semibold">
          Your workload
        </h2>
        <button type="button" onClick={props.onReset} className="text-sm text-zinc-500 underline">
          Reset to example
        </button>
      </div>

      {lines.map((line, index) => {
        // Editing a field confirms it, so it loses its "inferred" badge.
        const set = (patch: Partial<WorkloadLine>) =>
          props.onLineChange({
            ...line,
            ...patch,
            inferred: line.inferred?.filter((f) => !(f in patch)),
          });
        const guessed = (field: GuessableField) => line.inferred?.includes(field) ?? false;
        return (
          <fieldset
            key={line.id}
            className="grid gap-3 rounded-lg border border-zinc-200 p-4 sm:grid-cols-3 dark:border-zinc-800"
          >
            <legend className="px-1 text-sm font-medium">Line {index + 1}</legend>
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 sm:col-span-2 dark:text-zinc-400">
              What is it?
              <input
                className={inputClass}
                value={line.label}
                maxLength={80}
                onChange={(e) => set({ label: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <span>
                Current model
                {guessed("modelId") && <InferredBadge />}
              </span>
              <select className={inputClass} value={line.modelId} onChange={(e) => set({ modelId: e.target.value })}>
                {(Object.keys(PROVIDER_NAMES) as ProviderId[]).map((p) => (
                  <optgroup key={p} label={PROVIDER_NAMES[p]}>
                    {MODELS.filter((m) => m.provider === p).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.displayName} ({m.size})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <span>
                Task type
                {guessed("taskType") && <InferredBadge />}
              </span>
              <select
                className={inputClass}
                value={line.taskType}
                onChange={(e) => set({ taskType: e.target.value as WorkloadLine["taskType"] })}
              >
                {TASK_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {TASK_LABELS[t]}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 sm:col-span-2 dark:text-zinc-400">
              <span>
                Quality you need
                {guessed("quality") && <InferredBadge />}
              </span>
              <select
                className={inputClass}
                value={line.quality}
                onChange={(e) => set({ quality: e.target.value as WorkloadLine["quality"] })}
              >
                {QUALITY_LEVELS.map((q) => (
                  <option key={q} value={q}>
                    {QUALITY_LABELS[q]}
                  </option>
                ))}
              </select>
              <span className="font-normal text-zinc-500">We only suggest models that meet this for the task.</span>
            </label>

            <NumberField
              label="Requests per month"
              inferred={guessed("requestsPerMonth")}
              value={line.requestsPerMonth}
              max={10_000_000_000}
              onChange={(v) => set({ requestsPerMonth: v })}
            />
            <NumberField
              label="Avg input tokens"
              inferred={guessed("avgInputTokens")}
              value={line.avgInputTokens}
              max={2_000_000}
              onChange={(v) => set({ avgInputTokens: v })}
            />
            <NumberField
              label="Avg output tokens"
              inferred={guessed("avgOutputTokens")}
              value={line.avgOutputTokens}
              max={1_000_000}
              onChange={(v) => set({ avgOutputTokens: v })}
            />

            <ShareField
              label="Repeated prompt"
              hint="Input that is the same every time (system prompt, shared docs)"
              inferred={guessed("cacheableShare")}
              value={line.cacheableShare}
              onChange={(v) => set({ cacheableShare: v })}
            />
            <ShareField
              label="Can wait 24h"
              hint="Requests that don't need an instant answer"
              inferred={guessed("batchableShare")}
              value={line.batchableShare}
              onChange={(v) => set({ batchableShare: v })}
            />
            <ShareField
              label="Simple requests"
              hint="Easy enough for the provider's small model"
              inferred={guessed("routableShare")}
              value={line.routableShare}
              onChange={(v) => set({ routableShare: v })}
            />

            {lines.length > 1 && (
              <button
                type="button"
                onClick={() => props.onRemoveLine(line.id)}
                className="justify-self-start text-sm text-red-600 underline sm:col-span-3"
              >
                Remove this line
              </button>
            )}
          </fieldset>
        );
      })}

      {lines.length < 20 && (
        <button
          type="button"
          onClick={props.onAddLine}
          className="self-start rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium dark:border-zinc-700"
        >
          + Add another workload
        </button>
      )}

      <div className="flex flex-col gap-3 rounded-lg bg-zinc-50 p-4 dark:bg-zinc-900">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.commitDiscount}
            onChange={(e) => props.onSettingsChange({ ...settings, commitDiscount: e.target.checked })}
          />
          Add Meterline committed capacity (we assume a flat 20% off list price)
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            What if usage grows? <strong>{settings.growth}x</strong> today&apos;s volume
          </span>
          <input
            type="range"
            min={0.5}
            max={5}
            step={0.5}
            value={settings.growth}
            onChange={(e) => props.onSettingsChange({ ...settings, growth: clamp(Number(e.target.value), 0.5, 5) })}
          />
        </label>
      </div>
    </section>
  );
}
