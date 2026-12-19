import { createClient } from "@supabase/supabase-js";
import { workloadSchema, type Workload } from "@/lib/workload";
import type { Lead } from "./schema";

/*
 * Where reports and leads are stored.
 *
 * Two tables on purpose (supabase/schema.sql): `reports` holds only the
 * workload, `leads` holds the person. The public share page only ever reads
 * `reports`, so it cannot leak an email or company name even by mistake.
 *
 * Without Supabase keys (local development, tests) an in-memory store is
 * used instead. It forgets everything on restart.
 */

export interface ReportStore {
  /** Saves the workload and the lead; returns the new report's public id. */
  save(workload: Workload, lead: Lead): Promise<string>;
  /** The saved workload, or null if there is no such report. */
  get(id: string): Promise<Workload | null>;
}

const ID_ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** 10 random characters from a 56-letter alphabet: about 58 bits, unguessable and short enough to share. */
export function newReportId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (b) => ID_ALPHABET[b % ID_ALPHABET.length]).join("");
}

export const REPORT_ID_PATTERN = /^[a-zA-Z0-9]{10}$/;

export function memoryStore(): ReportStore & { leads: { reportId: string; lead: Lead }[] } {
  const reports = new Map<string, Workload>();
  const leads: { reportId: string; lead: Lead }[] = [];
  return {
    leads,
    async save(workload, lead) {
      const id = newReportId();
      reports.set(id, workload);
      leads.push({ reportId: id, lead });
      return id;
    },
    async get(id) {
      return reports.get(id) ?? null;
    },
  };
}

export function supabaseStore(url: string, serviceKey: string): ReportStore {
  // The service key bypasses row-level security, so this only ever runs on the server.
  const db = createClient(url, serviceKey, { auth: { persistSession: false } });
  return {
    async save(workload, lead) {
      const id = newReportId();
      const report = await db.from("reports").insert({ id, workload });
      if (report.error) throw new Error(`reports insert failed: ${report.error.message}`);
      const saved = await db.from("leads").insert({
        report_id: id,
        email: lead.email,
        company: lead.company || null,
        role: lead.role || null,
        spend_band: lead.spendBand ?? null,
        intent: lead.intent,
      });
      if (saved.error) throw new Error(`leads insert failed: ${saved.error.message}`);
      return id;
    },
    async get(id) {
      const { data, error } = await db.from("reports").select("workload").eq("id", id).maybeSingle();
      if (error) throw new Error(`reports select failed: ${error.message}`);
      if (!data) return null;
      // Old or hand-edited rows go through the same checks as anything else from outside the code.
      const parsed = workloadSchema.safeParse(data.workload);
      return parsed.success ? parsed.data : null;
    },
  };
}

// One store per server instance. In development the memory store lives on globalThis
// so hot reloads don't wipe it.
const globalForStore = globalThis as unknown as { tokentrimStore?: ReportStore };

export function getStore(): ReportStore {
  if (!globalForStore.tokentrimStore) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    globalForStore.tokentrimStore = url && key ? supabaseStore(url, key) : memoryStore();
  }
  return globalForStore.tokentrimStore;
}
