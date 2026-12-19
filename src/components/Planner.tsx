"use client";

import { useMemo, useSyncExternalStore } from "react";
import { buildReport } from "@/lib/engine/report";
import { newLine, type Workload } from "@/lib/workload";
import { getServerSnapshot, getSnapshot, resetWorkload, saveWorkload, subscribe } from "@/lib/workloadStore";
import { IntakeBox } from "./IntakeBox";
import { Results } from "./Results";
import { ReviewPanel } from "./ReviewPanel";
import { SaveReport } from "./SaveReport";
import { WorkloadForm } from "./WorkloadForm";

/**
 * The whole interactive part of the page: the form on the left, live results on the right.
 * The saved workload is the single source of truth; every edit saves it and React re-reads it.
 */
export function Planner() {
  const workload = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const report = useMemo(() => buildReport(workload), [workload]);

  const update = (next: Partial<Workload>) => saveWorkload({ ...workload, ...next });

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="flex flex-col gap-6">
        <IntakeBox onLines={(lines) => update({ lines, reviewPending: true })} />
        <WorkloadForm
          lines={workload.lines}
          settings={workload.settings}
          onLineChange={(line) => update({ lines: workload.lines.map((l) => (l.id === line.id ? line : l)) })}
          onAddLine={() => update({ lines: [...workload.lines, newLine(crypto.randomUUID())] })}
          onRemoveLine={(id) => update({ lines: workload.lines.filter((l) => l.id !== id) })}
          onSettingsChange={(settings) => update({ settings })}
          onReset={resetWorkload}
        />
      </div>
      {workload.reviewPending ? (
        <ReviewPanel lines={workload.lines.length} onConfirm={() => update({ reviewPending: false })} />
      ) : (
        <Results report={report} growth={workload.settings.growth}>
          <SaveReport workload={workload} report={report} />
        </Results>
      )}
    </div>
  );
}
