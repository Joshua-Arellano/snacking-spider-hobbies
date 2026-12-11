import { statusLabels } from "@/lib/commission-status";
import type { CommissionStatus } from "@/lib/validation/commission";

type Email = { subject: string; html: string };

function subjectText(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function escape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layout(title: string, body: string): string {
  return [
    '<div style="background:#f7e9d7;padding:32px;font-family:system-ui,sans-serif;color:#3b2a24">',
    '<div style="max-width:560px;margin:0 auto;background:#fdf6ec;border-radius:20px;padding:32px">',
    `<h1 style="font-family:Georgia,serif;font-size:24px;margin:0 0 16px">${escape(title)}</h1>`,
    body,
    '<p style="margin-top:32px;color:#6b5147;font-size:14px">The Snacking Spider</p>',
    "</div></div>",
  ].join("");
}

function paragraph(text: string): string {
  return `<p style="line-height:1.6">${escape(text)}</p>`;
}

function button(href: string, label: string): string {
  return `<p style="margin:24px 0"><a href="${escape(href)}" style="background:#c96a43;color:#f7e9d7;text-decoration:none;padding:12px 20px;border-radius:999px;display:inline-block">${escape(label)}</a></p>`;
}

export function commissionReceivedEmail(name: string, statusUrl: string): Email {
  return {
    subject: "I have your commission request",
    html: layout(
      "Request received",
      paragraph(`Hi ${name}, your commission request is in. I will read it and reply with any questions, then a quote.`) +
        button(statusUrl, "Follow your commission"),
    ),
  };
}

export function ownerNewCommissionEmail(
  name: string,
  email: string,
  summary: string,
  adminUrl: string,
): Email {
  return {
    subject: `New commission from ${subjectText(name)}`,
    html: layout(
      "New commission",
      paragraph(`${name} <${email}> sent a request.`) +
        `<pre style="white-space:pre-wrap;background:#f7e9d7;padding:16px;border-radius:12px;font-size:14px">${escape(summary)}</pre>` +
        button(adminUrl, "Open in admin"),
    ),
  };
}

export function quoteSentEmail(
  name: string,
  amount: number,
  message: string,
  statusUrl: string,
): Email {
  return {
    subject: `Your commission quote: $${amount.toFixed(2)}`,
    html: layout(
      "Your quote",
      paragraph(`Hi ${name}, here is the quote for your commission.`) +
        `<p style="font-size:20px;font-weight:600">$${amount.toFixed(2)}</p>` +
        `<p style="white-space:pre-line;line-height:1.6">${escape(message)}</p>` +
        button(statusUrl, "Accept the quote"),
    ),
  };
}

export function statusUpdateEmail(
  name: string,
  status: CommissionStatus,
  statusUrl: string,
): Email {
  return {
    subject: `Commission update: ${statusLabels[status]}`,
    html: layout(
      "Commission update",
      paragraph(`Hi ${name}, your commission is now: ${statusLabels[status]}.`) +
        button(statusUrl, "See the details"),
    ),
  };
}

export function contactEmail(
  name: string,
  email: string,
  message: string,
): Email {
  return {
    subject: `Message from ${subjectText(name)}`,
    html: layout(
      "New message",
      paragraph(`${name} <${email}> wrote:`) +
        `<p style="white-space:pre-line;line-height:1.6">${escape(message)}</p>`,
    ),
  };
}

export function ownerQuoteAcceptedEmail(
  name: string,
  adminUrl: string,
): Email {
  const safeName = subjectText(name);
  return {
    subject: `${safeName} accepted their quote`,
    html: layout(
      "Quote accepted",
      paragraph(`${safeName} accepted the quote for their commission.`) +
        button(adminUrl, "Open in admin"),
    ),
  };
}

export function newsletterWelcomeEmail(): Email {
  return {
    subject: "Studio notes, now and then",
    html: layout(
      "You are on the list",
      paragraph(
        "Thanks for signing up. I send occasional notes about new pieces, patterns and what is on the hook. No spam — reply to this email and I will remove you.",
      ),
    ),
  };
}
