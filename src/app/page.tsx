import { Planner } from "@/components/Planner";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-8">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold tracking-tight">TokenTrim</p>
        <h1 className="text-3xl font-semibold tracking-tight">Find out what your LLM API bill should cost.</h1>
        <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
          Describe your workload in plain English. See cheaper models that meet your quality bar, the pricing levers
          you&apos;re missing, and your savings in seconds.
        </p>
      </header>
      <Planner />
      <footer className="border-t border-zinc-200 pt-4 text-xs text-zinc-500 dark:border-zinc-800">
        Prices are USD per 1M tokens from each provider&apos;s pricing page, checked 2026-12-17. Short-context
        prices only. Your inputs stay in this browser.
      </footer>
    </main>
  );
}
