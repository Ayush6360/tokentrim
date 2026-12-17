"use client";

import { useMemo, useSyncExternalStore } from "react";
import { buildReport } from "@/lib/engine/report";
import { newLine, type Workload } from "@/lib/workload";
import { getServerSnapshot, getSnapshot, resetWorkload, saveWorkload, subscribe } from "@/lib/workloadStore";
import { Results } from "./Results";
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
      <WorkloadForm
        lines={workload.lines}
        settings={workload.settings}
        onLineChange={(line) => update({ lines: workload.lines.map((l) => (l.id === line.id ? line : l)) })}
        onAddLine={() => update({ lines: [...workload.lines, newLine(crypto.randomUUID())] })}
        onRemoveLine={(id) => update({ lines: workload.lines.filter((l) => l.id !== id) })}
        onSettingsChange={(settings) => update({ settings })}
        onReset={resetWorkload}
      />
      <Results report={report} growth={workload.settings.growth} />
    </div>
  );
}
