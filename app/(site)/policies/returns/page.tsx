import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  alternates: { canonical: "/policies/returns" },
  title: "Returns policy",
  description: "Returns and refunds for Snacking Spider Hobbies orders.",
};

export default function ReturnsPolicyPage() {
  return (
    <>
      <h1>Returns</h1>
      <p>
        I want you to love what arrives. If something isn&apos;t right, here&apos;s
        how returns work.
      </p>

      <h2>Ready-made items</h2>
      <p>
        Unused ready-made items can be returned within 14 days of delivery for a
        refund, minus the original shipping cost. Email me first so I know
        it&apos;s coming.
      </p>

      <h2>Commissions</h2>
      <p>
        Custom pieces are made just for you, so they can&apos;t be returned.
        During the process you&apos;ll see progress photos, and I&apos;ll fix any
        mistakes on my end before shipping.
      </p>

      <h2>Damaged or faulty</h2>
      <p>
        If your order arrives damaged, contact me within 7 days with a photo and
        I&apos;ll repair or replace it.
      </p>

      <h2>Patterns</h2>
      <p>
        Digital patterns are non-refundable once downloaded. If you have trouble
        with a pattern, email me and I&apos;ll help.
      </p>

      <p>
        To start a return, use the{" "}
        <Link href="/contact">contact form</Link>.
      </p>
    </>
  );
}
