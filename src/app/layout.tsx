import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#050D1A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://physiosphere.in"),
  title:
    "PhysioSphere | Global Physiotherapy Licensure Coaching — DHA, DOH, MOH, NPTE, CPTE, APC, HCPC & CORU",
  description:
    "Clear your DHA, DOH (HAAD), MOH, NPTE, CPTE, APC, HCPC, CORU or Germany physiotherapy licensing exam. Founded in 2012 by Dr. Khyati M. Shah — 1,500+ physiotherapists guided with a 95% success rate.",
  alternates: {
    canonical: "https://physiosphere.in",
  },
  openGraph: {
    type: "website",
    siteName: "PhysioSphere",
    url: "https://physiosphere.in",
    title:
      "PhysioSphere — Clear Your Global Physiotherapy License First Attempt",
    description:
      "Trusted by 1,500+ physiotherapists worldwide since 2012. One-to-one coaching & licensure guidance across 9 global pathways by Dr. Khyati M. Shah.",
    images: [
      {
        url: "/images/og-physiosphere.png",
        width: 1200,
        height: 630,
        alt: "PhysioSphere — Global Physiotherapy Licensure & Exam Preparation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "PhysioSphere — Global Physiotherapy Licensure Coaching & Mock Tests",
    description:
      "DHA, DOH, MOH, NPTE, CPTE, APC, HCPC, CORU & Germany licensure guidance by Dr. Khyati M. Shah (Est. 2012, 95% success rate).",
    images: ["/images/og-physiosphere.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-[#050D1A] text-[#0B172A] antialiased selection:bg-[#E5C16C]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
