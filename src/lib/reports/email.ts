import { Resend } from "resend";
import { money } from "@/lib/format";

/*
 * The transactional email: a link to the saved report.
 * Sending is best effort: if it fails, the report is still saved and the
 * page shows the link, so the user never loses their result.
 */

export interface ReportEmail {
  to: string;
  reportUrl: string;
  monthlySaving: number;
}

export type EmailSender = (email: ReportEmail) => Promise<void>;

export function reportEmailHtml({ reportUrl, monthlySaving }: ReportEmail): string {
  const headline =
    monthlySaving >= 50
      ? `You could save about ${money(monthlySaving)} a month on your LLM API bill.`
      : "Your LLM setup is already efficient. We'll tell you when prices drop for your stack.";
  // reportUrl is built by us from a random id, never from user input.
  return `<p>${headline}</p>
<p><a href="${reportUrl}">Open your TokenTrim report</a></p>
<p>The public link shows models, volumes and savings only, never your email or company.</p>`;
}

export function resendSender(apiKey: string, from: string): EmailSender {
  const resend = new Resend(apiKey);
  return async (email) => {
    const { error } = await resend.emails.send({
      from,
      to: email.to,
      subject: "Your TokenTrim LLM cost report",
      html: reportEmailHtml(email),
    });
    if (error) throw new Error(`email failed: ${error.message}`);
  };
}

/**
 * Brevo's transactional API. Unlike Resend without a domain, it can send to anyone
 * from a single verified sender address (free plan: 300 emails a day).
 */
export function brevoSender(apiKey: string, fromEmail: string, fetchImpl: typeof fetch = fetch): EmailSender {
  return async (email) => {
    const res = await fetchImpl("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "TokenTrim", email: fromEmail },
        to: [{ email: email.to }],
        subject: "Your TokenTrim LLM cost report",
        htmlContent: reportEmailHtml(email),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`email failed: Brevo ${res.status} ${await res.text()}`);
  };
}

/** No email key: skip sending (local development). */
export const noEmail: EmailSender = async () => {};

/** Brevo if configured (sends to anyone), else Resend (to the account owner only without a domain), else none. */
export function senderFromEnv(): EmailSender {
  const brevo = process.env.BREVO_API_KEY;
  const sender = process.env.EMAIL_SENDER;
  if (brevo && sender) return brevoSender(brevo, sender);
  const resend = process.env.RESEND_API_KEY;
  return resend ? resendSender(resend, process.env.EMAIL_FROM ?? "TokenTrim <onboarding@resend.dev>") : noEmail;
}
