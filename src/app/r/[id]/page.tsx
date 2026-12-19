import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Results } from "@/components/Results";
import { buildReport } from "@/lib/engine/report";
import { money } from "@/lib/format";
import { loadWorkload } from "./report";

/*
 * The public, shareable version of a saved report. It is rebuilt from the
 * stored workload with the same engine, so it always matches the math.
 * It only reads the `reports` table: no email, company or role exists here.
 */

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const { id } = await params;
  const workload = await loadWorkload(id);
  if (!workload) return { title: "Report not found · TokenTrim" };
  const report = buildReport(workload);
  const title =
    report.saving >= 50
      ? `This team could save ${money(report.saving * 12)} a year on LLM APIs`
      : "This team's LLM setup is already efficient";
  const description = `From ${money(report.currentTotal)} to ${money(report.optimizedTotal)} a month with caching, batching, routing and cheaper models. Check your own stack free on TokenTrim.`;
  return {
    title: `${title} · TokenTrim`,
    description,
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

async function SharedReport({ params }: { params: PageProps<"/r/[id]">["params"] }) {
  const { id } = await params;
  const workload = await loadWorkload(id);
  if (!workload) notFound();
  return <Results report={buildReport(workload)} growth={workload.settings.growth} shared />;
}

export default function SharedReportPage({ params }: PageProps<"/r/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-10 sm:px-8">
      <header className="flex flex-col gap-2">
        <Link href="/" className="text-sm font-semibold tracking-tight">
          TokenTrim
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">A shared LLM cost report</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Models, volumes and savings only. Who made it stays private.
        </p>
      </header>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading the report…</p>}>
        <SharedReport params={params} />
      </Suspense>
      <Link
        href="/"
        className="self-start rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        Check your own LLM bill, free
      </Link>
    </main>
  );
}
