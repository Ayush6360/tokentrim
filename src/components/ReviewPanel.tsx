import { InferredBadge } from "./IntakeBox";

/**
 * Shown instead of the results right after the AI fills the form, so the user
 * checks the values (especially the inferred ones) before any cost is calculated.
 */
export function ReviewPanel({ lines, onConfirm }: { lines: number; onConfirm: () => void }) {
  return (
    <section
      aria-labelledby="review-heading"
      className="flex flex-col gap-3 self-start rounded-lg border border-amber-300 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950/30"
    >
      <h2 id="review-heading" className="text-lg font-semibold">
        Check the {lines === 1 ? "workload" : `${lines} workloads`} first
      </h2>
      <p className="text-sm">
        We filled in the form from your description. Values marked <InferredBadge /> are our guesses. Fix anything that
        looks wrong on the left, then calculate.
      </p>
      <button
        type="button"
        onClick={onConfirm}
        className="self-start rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        Looks right, calculate savings
      </button>
    </section>
  );
}
