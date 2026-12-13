/* eslint-disable @next/next/no-page-custom-font */
import type { Metadata, Viewport } from "next";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { AppProviders } from "@/components/AppProviders";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#050D1A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "International Physiotherapy Exam Coaching in India | PhysioSphere",
    template: "%s | PhysioSphere",
  },
  description:
    "Prepare for DHA, DOH, MOH, NPTE, CPTE and APC pathways with PhysioSphere. Get HCPC, CORU and Germany registration guidance. Book a profile evaluation.",
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    url: `${SITE_URL}/`,
    title: "International Physiotherapy Exam Coaching in India | PhysioSphere",
    description:
      "Prepare for DHA, DOH, MOH, NPTE, CPTE and APC pathways with PhysioSphere. Get HCPC, CORU and Germany registration guidance by Dr. Khyati M. Shah (Est. 2012).",
    images: [
      {
        url: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
        width: 1200,
        height: 630,
        alt: "PhysioSphere — International Physiotherapy Exam Coaching & Global Licensure Guidance",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "International Physiotherapy Exam Coaching in India | PhysioSphere",
    description:
      "DHA, DOH, MOH, NPTE, CPTE, APC exam coaching and HCPC, CORU & Germany registration guidance by Dr. Khyati M. Shah (Est. 2012).",
    images: [`${SITE_URL}${DEFAULT_OG_IMAGE}`],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&display=swap"
        />
      </head>
      <body className="bg-[#050D1A] text-[#0B172A] antialiased selection:bg-[#E5C16C]/30 selection:text-white">
        <AnalyticsProvider />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
