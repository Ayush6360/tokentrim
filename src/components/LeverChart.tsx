import { money } from "@/lib/format";
import type { LeverName } from "@/lib/engine/waterfall";
import { LEVER_ORDER } from "@/lib/engine/waterfall";

export const LEVER_LABELS: Record<LeverName, string> = {
  downgrade: "Cheaper model that meets your quality need",
  routing: "Route simple requests",
  cache: "Prompt caching",
  batch: "Batch API",
  commit: "Meterline commitment (20%)",
};

/** Horizontal bars, one per lever, sized by monthly dollars saved. Plain divs: no chart library needed. */
export function LeverChart({ byLever }: { byLever: Record<LeverName, number> }) {
  const rows = LEVER_ORDER.map((lever) => ({ lever, saving: byLever[lever] })).filter((r) => r.saving > 0.005);
  const max = Math.max(...rows.map((r) => r.saving), 0);

  if (rows.length === 0) {
    return (
      <p className="text-sm text-zinc-500">
        No savings yet. Try filling in the repeated prompt, can-wait or simple-request shares.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2" aria-label="Monthly savings by lever">
      {rows.map(({ lever, saving }) => (
        <li key={lever} className="grid grid-cols-[10rem_1fr_6rem] items-center gap-3 text-sm">
          <span>{LEVER_LABELS[lever]}</span>
          <span className="h-3 rounded bg-zinc-100 dark:bg-zinc-800">
            <span
              className="block h-3 rounded bg-emerald-600"
              style={{ width: `${Math.max(2, (saving / max) * 100)}%` }}
            />
          </span>
          <span className="text-right font-medium tabular-nums">{money(saving)}</span>
        </li>
      ))}
    </ul>
  );
}
