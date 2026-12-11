import { Resend } from "resend";
import { emailEnv, isEmailConfigured } from "@/lib/env";

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
};

let client: Resend | null = null;

/**
 * Sends transactional email. Without a Resend key the message is logged and
 * reported as unsent, so demo mode never pretends an email went out.
 */
export async function sendEmail(
  message: EmailMessage,
): Promise<{ sent: boolean }> {
  if (!isEmailConfigured) {
    console.info(`[email:demo] ${message.subject}`);
    return { sent: false };
  }

  try {
    client ??= new Resend(emailEnv.apiKey!);
    const { error } = await client.emails.send({
      from: emailEnv.from!,
      to: message.to,
      subject: message.subject,
      html: message.html,
      replyTo: message.replyTo,
    });

    if (error) {
      console.error("email send failed:", error);
      return { sent: false };
    }
    return { sent: true };
  } catch (error) {
    console.error("email send failed:", error);
    return { sent: false };
  }
}
