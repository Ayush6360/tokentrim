import { CACHE_HIT_RATE, type LineReport, type Report } from "@/lib/engine/report";
import { money, percent } from "@/lib/format";
import { LeverChart } from "./LeverChart";

/** Plain-English list of what the plan changes for one line, with the quality caveats people asked for. */
function changes(l: LineReport): string[] {
  const out: string[] = [];
  const { plan, current } = l;
  if (plan.downgradeTo) {
    out.push(`Move to ${plan.downgradeTo.displayName} (${plan.downgradeTo.size}). Test quality first.`);
  }
  if (plan.routing) {
    out.push(`Send ${percent(plan.routing.share)} of requests to ${plan.routing.to.displayName}. Test quality on those requests.`);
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
  if (plan.commitDiscount) out.push(`${percent(plan.commitDiscount)} committed-spend discount.`);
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

export function Results({ report, growth }: { report: Report; growth: number }) {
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

      <div className="flex flex-col gap-2">
        <h3 className="font-medium">Where the savings come from</h3>
        <LeverChart byLever={report.byLever} />
        <p className="text-xs text-zinc-500">
          Each lever is counted on what is left after the ones above it, so the bars add up exactly to the total saving.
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
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">{money(l.waterfall.listCost)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{money(l.waterfall.finalCost)}</td>
                  <td className="py-2 pr-3">
                    <ul className="list-disc pl-4 text-xs">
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

      <div className="flex flex-col gap-2">
        <h3 className="font-medium">Same-size models at other providers</h3>
        <p className="text-xs text-zinc-500">
          List price for the same traffic, before any savings levers. Same size is not the same quality: run your
          own evals before switching.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {report.lines.map((l) => (
            <div key={l.line.id} className="rounded-lg border border-zinc-200 p-3 text-sm dark:border-zinc-800">
              <div className="mb-2 font-medium">
                {l.line.label || "Untitled"}{" "}
                <span className="font-normal text-zinc-500">
                  now {l.current.displayName}, {money(l.waterfall.listCost)}
                </span>
              </div>
              <ol className="flex flex-col gap-1">
                {l.alternatives.map((a) => {
                  const diff = a.monthlyCost - l.waterfall.listCost;
                  return (
                    <li key={a.model.id} className="flex justify-between gap-2">
                      <span>{a.model.displayName}</span>
                      <span className="tabular-nums">
                        {money(a.monthlyCost)}{" "}
                        <span className={diff < 0 ? "text-emerald-700 dark:text-emerald-400" : "text-zinc-500"}>
                          {Math.abs(diff) < 0.005
                            ? "(same price)"
                            : `(${diff < 0 ? "−" : "+"}${money(Math.abs(diff))})`}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
