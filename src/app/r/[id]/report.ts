import { cache } from "react";
import { REPORT_ID_PATTERN, getStore } from "@/lib/reports/store";

/** One read per request, shared by the page, its metadata and nothing else. */
export const loadWorkload = cache(async (id: string) => {
  if (!REPORT_ID_PATTERN.test(id)) return null;
  return getStore().get(id);
});
