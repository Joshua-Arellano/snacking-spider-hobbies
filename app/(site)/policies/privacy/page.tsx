import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/policies/privacy" },
  title: "Privacy policy",
  description: "What data Snacking Spider Hobbies collects and how it's used.",
};

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <h1>Privacy</h1>
      <p>
        I collect as little as possible, and I never sell your data. This page
        explains what I do with it.
      </p>

      <h2>What I collect</h2>
      <ul>
        <li>
          <strong>Orders:</strong> name, shipping address and email, handled by
          Shopify to process payments and fulfil orders. Card details never
          reach this site.
        </li>
        <li>
          <strong>Commissions:</strong> the details and reference files you
          submit, stored in Supabase so we can work together.
        </li>
        <li>
          <strong>Newsletter:</strong> your email address, if you choose to
          subscribe.
        </li>
        <li>
          <strong>Messages:</strong> contact form and commission chat messages.
        </li>
      </ul>

      <h2>How it&apos;s used</h2>
      <p>
        To fulfil orders, reply to enquiries, manage commissions and send the
        occasional newsletter you asked for. Emails are delivered via Resend.
      </p>

      <h2>Third parties</h2>
      <ul>
        <li>Shopify — checkout, payments and order management.</li>
        <li>Supabase — database, file storage and authentication.</li>
        <li>Resend — transactional email.</li>
        <li>Cloudflare Turnstile — spam protection on public forms.</li>
      </ul>

      <h2>Your choices</h2>
      <p>
        You can ask me to remove you from the newsletter or delete your
        commission data by emailing{" "}
        <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>.
      </p>
    </>
  );
}
