import { EXAMPLE_WORKLOAD, parseWorkload, type Workload } from "./workload";

/*
 * Keeps the form in localStorage so it survives a page refresh.
 *
 * React reads it through useSyncExternalStore (see Planner.tsx). That hook
 * needs three things, which is all this file provides:
 *   subscribe          - call me back when the saved value changes
 *   getSnapshot        - the current value in the browser
 *   getServerSnapshot  - what to render on the server, where there is no localStorage
 * Using the hook (instead of reading localStorage in useEffect) avoids a
 * hydration mismatch and an extra render.
 */

const KEY = "tokentrim:workload:v1";
const listeners = new Set<() => void>();
let cached: { raw: string | null; value: Workload } | null = null;

export function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("storage", onChange); // another tab changed it
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function getSnapshot(): Workload {
  const raw = window.localStorage.getItem(KEY);
  // Must return the same object while nothing changed, or React re-renders forever.
  if (cached && cached.raw === raw) return cached.value;
  cached = { raw, value: parseWorkload(raw) };
  return cached.value;
}

export function getServerSnapshot(): Workload {
  return EXAMPLE_WORKLOAD;
}

export function saveWorkload(workload: Workload): void {
  window.localStorage.setItem(KEY, JSON.stringify(workload));
  listeners.forEach((l) => l());
}

export function resetWorkload(): void {
  window.localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}
