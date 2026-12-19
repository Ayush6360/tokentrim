import { z } from "zod";
import { workloadSchema } from "@/lib/workload";

/*
 * What the "save this report" form sends, and how we check it.
 * The workload goes to the public share page; everything about the person
 * (email, company, role, spend) is stored separately and never shown there.
 */

export const SPEND_BANDS = ["under_100", "100_1k", "1k_10k", "10k_50k", "over_50k"] as const;
export const SPEND_BAND_LABELS: Record<(typeof SPEND_BANDS)[number], string> = {
  under_100: "Under $100 / month",
  "100_1k": "$100 to $1k / month",
  "1k_10k": "$1k to $10k / month",
  "10k_50k": "$10k to $50k / month",
  over_50k: "Over $50k / month",
};

/** Why they left their email: save the report, talk to Meterline, or hear about price drops. */
export const INTENTS = ["save", "call", "price_alert"] as const;

export const saveRequestSchema = z.object({
  email: z.email().max(254),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(60).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  intent: z.enum(INTENTS),
  workload: workloadSchema,
  /** Honeypot: a hidden field people never fill in. Bots that fill every field get a fake success. */
  website: z.string().max(200).optional(),
});

export type SaveRequest = z.infer<typeof saveRequestSchema>;
export type Lead = Omit<SaveRequest, "workload" | "website">;
