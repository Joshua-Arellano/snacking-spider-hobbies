import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/policies/shipping" },
  title: "Shipping policy",
  description: "How and where Snacking Spider Hobbies ships orders.",
};

export default function ShippingPolicyPage() {
  return (
    <>
      <h1>Shipping</h1>
      <p>
        Snacking Spider Hobbies currently ships within the United States only.
        I hope to add international shipping soon — join the newsletter to hear
        when that changes.
      </p>

      <h2>Processing times</h2>
      <ul>
        <li>Ready-made items: 1–3 business days.</li>
        <li>Made-to-order items: usually 2–3 weeks.</li>
        <li>
          Large commissions and blankets: 6–8 weeks, confirmed in your quote.
        </li>
      </ul>

      <h2>Rates and carriers</h2>
      <p>
        Shipping is calculated at checkout based on weight and destination.
        Orders ship via USPS or UPS with tracking where available.
      </p>

      <h2>Tracking</h2>
      <p>
        You&apos;ll receive a tracking link by email as soon as your parcel
        leaves the studio.
      </p>

      <h2>Lost or delayed parcels</h2>
      <p>
        If tracking hasn&apos;t updated in a while, get in touch and I&apos;ll
        help chase it down.
      </p>
    </>
  );
}
