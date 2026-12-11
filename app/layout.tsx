import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fraunces, Inter } from "next/font/google";
import { getSiteSettings } from "@/lib/content";
import { site } from "@/lib/site";
import { absoluteUrl, safeJsonLd } from "@/lib/utils";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

function metadataBaseUrl(): URL {
  try {
    return new URL(absoluteUrl());
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  metadataBase: metadataBaseUrl(),
  title: {
    default: `${site.name} — Handmade crochet & commissions`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "crochet",
    "amigurumi",
    "handmade plushies",
    "crochet commissions",
    "crochet patterns",
    "handmade gifts",
  ],
  authors: [{ name: site.name }],
  creator: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — Handmade crochet & commissions`,
    description: site.description,
    images: [
      {
        url: absoluteUrl("/brand/og.png"),
        width: 1200,
        height: 630,
        alt: `${site.name} mascot nibbling yarn`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — Handmade crochet & commissions`,
    description: site.description,
    images: [absoluteUrl("/brand/og.png")],
  },
  icons: {
    icon: [{ url: absoluteUrl("/brand/icon.png"), type: "image/png" }],
    apple: [{ url: absoluteUrl("/brand/icon.png"), sizes: "512x512" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#FBF7F3",
  colorScheme: "light",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();
  const socials = Object.values(settings.socials ?? {}).filter((url) =>
    /^https?:\/\//i.test(url),
  );
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.title || site.name,
    url: absoluteUrl(),
    logo: absoluteUrl("/brand/logo.png"),
    image: absoluteUrl("/brand/og.png"),
    description: site.description,
    email: settings.contact_email || site.contactEmail,
    sameAs: socials,
  };
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fraunces.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2 focus:text-ivory"
        >
          Skip to content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(organizationJsonLd) }}
        />
      </body>
    </html>
  );
}
