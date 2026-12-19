import { ImageResponse } from "next/og";
import { buildReport } from "@/lib/engine/report";
import { money, percent } from "@/lib/format";
import { loadWorkload } from "./report";

/* The link preview for a shared report, generated from the saved numbers. */

export const alt = "TokenTrim LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const workload = await loadWorkload(id);
  const report = workload ? buildReport(workload) : null;
  const efficient = !report || report.saving < 50;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#09090b",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 36, fontWeight: 700 }}>TokenTrim</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", fontSize: 40, color: "#a1a1aa" }}>
            {efficient ? "LLM setup check" : "Potential LLM API savings"}
          </div>
          <div style={{ display: "flex", fontSize: 112, fontWeight: 700, color: efficient ? "#fafafa" : "#34d399" }}>
            {efficient ? "Already efficient" : `${money(report.saving * 12)} / year`}
          </div>
          {report && !efficient && (
            <div style={{ display: "flex", fontSize: 40, color: "#d4d4d8" }}>
              {`${money(report.currentTotal)} → ${money(report.optimizedTotal)} a month (${percent(report.savingShare)} less)`}
            </div>
          )}
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#a1a1aa" }}>
          Caching · batching · routing · cheaper models. Check your own bill free.
        </div>
      </div>
    ),
    size,
  );
}
