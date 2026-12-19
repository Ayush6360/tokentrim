import { reasonFor, tradeOff } from "@/lib/engine/reason";
import { CACHE_HIT_RATE, type LineReport, type Report } from "@/lib/engine/report";
import { money, percent } from "@/lib/format";
import { QUALITY_LABELS, TASK_LABELS, TIER_LABELS } from "@/lib/quality/tiers";
import { LeverChart } from "./LeverChart";

/** Plain-English list of what the plan changes for one line, with the quality caveats people asked for. */
function changes(l: LineReport): string[] {
  const out: string[] = [];
  const { plan, current } = l;
  if (plan.downgradeTo) {
    out.push(`Move to ${plan.downgradeTo.displayName}. Test quality on your own prompts first.`);
  }
  if (plan.routing) {
    out.push(
      `Send ${percent(plan.routing.share)} of requests to ${plan.routing.to.displayName}. Test quality on those requests.`,
    );
  }
  if (plan.cache) {
    const model = plan.downgradeTo ?? current;
    out.push(
      model.cacheRead === null
        ? `${model.displayName} has no published cache price, so caching saves nothing here.`
        : `Cache the repeated ${percent(plan.cache.cacheableShare)} of the prompt (assumes ${percent(CACHE_HIT_RATE)} cache hits).`,
    );
  }
  if (plan.batchShare) {
    const model = plan.downgradeTo ?? current;
    out.push(
      model.batchMultiplier === null
        ? `${model.displayName} has no batch API, so batching saves nothing here.`
        : `Run ${percent(plan.batchShare)} of requests through the batch API.`,
    );
  }
  if (plan.commitDiscount)
    out.push(`${percent(plan.commitDiscount)} off list with Meterline committed capacity (assumed).`);
  return out.length ? out : ["No changes suggested yet."];
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
      {sub && <div className="text-xs text-zinc-500">{sub}</div>}
    </div>
  );
}

/** Over $1k/month: point to Meterline. Under $50: say so honestly instead of inventing savings. */
function Callout({ report, shared }: { report: Report; shared: boolean }) {
  const cta = (label: string) =>
    shared ? null : (
      <a href="#save-report" className="mt-2 inline-block font-medium underline underline-offset-2">
        {label}
      </a>
    );
  if (report.saving > 1000) {
    return (
      <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm dark:border-emerald-800 dark:bg-emerald-950/30">
        <p className="font-semibold">
          {shared ? "This team" : "You"} could save {money(report.saving * 12)} a year. Meterline can get you more.
        </p>
        <p className="mt-1">
          At this spend, Meterline&apos;s committed-use capacity typically adds about 20% off list on top of these
          changes, and its routing gateway applies the model switches for you.
        </p>
        {cta("Book a short call with Meterline")}
      </div>
    );
  }
  if (report.saving < 50) {
    return (
      <div className="rounded-lg border border-zinc-300 bg-zinc-50 p-4 text-sm dark:border-zinc-700 dark:bg-zinc-900">
        <p className="font-semibold">{shared ? "This setup" : "Your setup"} is already efficient.</p>
        <p className="mt-1">
          We found less than $50 a month to save, and we won&apos;t invent more. Prices drop often.
        </p>
        {cta("Tell me when prices drop for my stack")}
      </div>
    );
  }
  return null;
}

export function Results({
  report,
  growth,
  shared = false,
  children,
}: {
  report: Report;
  growth: number;
  /** The public share page: no calls to action that only make sense for the owner. */
  shared?: boolean;
  /** Rendered at the end, e.g. the save form. */
  children?: React.ReactNode;
}) {
  return (
    <section aria-labelledby="results-heading" className="flex flex-col gap-6">
      <div>
        <h2 id="results-heading" className="text-lg font-semibold">
          Results
        </h2>
        {growth !== 1 && <p className="text-sm text-zinc-500">At {growth}x today&apos;s volume.</p>}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Spend now" value={money(report.currentTotal)} sub="per month, list price" />
        <Stat label="With the changes" value={money(report.optimizedTotal)} sub="per month" />
        <Stat
          label="You save"
          value={money(report.saving)}
          sub={`${percent(report.savingShare)} · ${money(report.saving * 12)} a year`}
        />
      </div>

      <Callout report={report} shared={shared} />

      <div className="flex flex-col gap-2">
        <h3 className="font-medium">Where the savings come from</h3>
        <LeverChart byLever={report.byLever} />
        <p className="text-xs text-zinc-500">
          Levers are applied in this order: switch model, route simple requests, cache, batch, then commitment. Each one
          is counted on what is left after the ones above it, so the bars add up exactly to the total. Model switches
          come first because caching savings on a model you are about to leave are not real savings.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-medium">By workload</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-zinc-500">
              <tr>
                <th className="py-2 pr-3">Workload</th>
                <th className="py-2 pr-3 text-right">Now</th>
                <th className="py-2 pr-3 text-right">After</th>
                <th className="py-2 pr-3">What changes</th>
              </tr>
            </thead>
            <tbody>
              {report.lines.map((l) => (
                <tr key={l.line.id} className="border-t border-zinc-200 align-top dark:border-zinc-800">
                  <td className="py-2 pr-3">
                    <div className="font-medium">{l.line.label || "Untitled"}</div>
                    <div className="text-xs text-zinc-500">{l.current.displayName}</div>
                    <div className="text-xs text-zinc-500">
                      {TASK_LABELS[l.line.taskType]} · {QUALITY_LABELS[l.line.quality]}
                    </div>
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">{money(l.waterfall.listCost)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{money(l.waterfall.finalCost)}</td>
                  <td className="py-2 pr-3">
                    <p className="mb-1 text-sm">{reasonFor(l)}</p>
                    <ul className="list-disc pl-4 text-xs text-zinc-600 dark:text-zinc-400">
                      {changes(l).map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-medium">Top 3 options for each workload</h3>
        <p className="text-xs text-zinc-500">
          The cheapest models whose quality tier meets your requirement for that task, at list price before any lever.
          Tiers come from public Arena leaderboard scores (see MODEL_TIERS.md). Run your own evals before switching.
        </p>
        {report.lines.map((l) => (
          <div key={l.line.id} className="overflow-x-auto rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
            <div className="mb-2 text-sm font-medium">
              {l.line.label || "Untitled"}{" "}
              <span className="font-normal text-zinc-500">
                now {l.current.displayName}, {money(l.waterfall.listCost)}
              </span>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="text-zinc-500">
                <tr>
                  <th className="py-1 pr-2 font-medium">Model</th>
                  <th className="py-1 pr-2 text-right font-medium">Per month</th>
                  <th className="py-1 pr-2 font-medium">Tier</th>
                  <th className="py-1 font-medium">Trade-off</th>
                </tr>
              </thead>
              <tbody>
                {l.options.map((o) => (
                  <tr key={o.model.id} className="border-t border-zinc-100 align-top dark:border-zinc-800">
                    <td className="py-1 pr-2">{o.model.displayName}</td>
                    <td className="py-1 pr-2 text-right tabular-nums">{money(o.monthlyCost)}</td>
                    <td className="py-1 pr-2">{TIER_LABELS[o.tier]}</td>
                    <td className="py-1">{tradeOff(o.model.id, l)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      {children}
    </section>
  );
}
