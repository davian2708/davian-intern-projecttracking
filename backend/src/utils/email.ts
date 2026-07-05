import { env } from "../config/env";

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

const FROM_ADDRESS = "Pulse <onboarding@resend.dev>";

/**
 * Sends a transactional email via the Resend API (https://resend.com).
 * If RESEND_API_KEY isn't set (e.g. local dev without an account yet),
 * this logs to the console instead of throwing, so nothing else breaks —
 * the app behaves the same as before until you add a real key.
 */
export async function sendEmail({ to, subject, html }: SendEmailInput) {
  if (!env.resendApiKey) {
    console.log(`[email:mock] to=${to} subject="${subject}"`);
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM_ADDRESS, to, subject, html }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error(`[email] Resend request failed (${res.status}): ${body}`);
    }
  } catch (err) {
    console.error("[email] Failed to send email:", err);
  }
}