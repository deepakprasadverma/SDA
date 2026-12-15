import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { BRAND_CONFIG } from "@/config/brand";
import { SITE_CONFIG } from "@/config/site";
import { buildGlobalSchemas } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Providers } from "@/components/providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloatingButton } from "@/components/WhatsAppFloatingButton";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#F8FAFC",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: `${BRAND_CONFIG.name} | Online Internships, Practical Training & Digital Services`,
    template: `%s | ${BRAND_CONFIG.name}`,
  },
  description:
    "Launch your tech career with real-world 1, 2, and 3-month online internships across 16+ domains with domain roadmap videos, 1-to-1 mentorship, LOR, and QR-verified certificates. Web, mobile, cloud & AI digital services from Hazaribagh, Jharkhand.",
  keywords: [
    "online internship India",
    "tech internship with certificate",
    "Hazaribagh IT training",
    "Jharkhand online internship",
    "full stack internship",
    "AI internship for students",
    "web development services Hazaribagh",
    "Spark Digital Architecture",
  ],
  authors: [{ name: BRAND_CONFIG.name, url: SITE_CONFIG.siteUrl }],
  creator: BRAND_CONFIG.name,
  publisher: BRAND_CONFIG.name,
  alternates: {
    canonical: "./",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_CONFIG.siteUrl,
    title: `${BRAND_CONFIG.name} — Industry-Ready Online Internships & Digital Services`,
    description:
      "Learn practical tech skills, complete sequential internship tasks, earn QR-verified certificates, and partner for custom software solutions.",
    siteName: BRAND_CONFIG.name,
    images: [
      {
        url: "/images/showcase/hero-students.jpg",
        width: 1200,
        height: 630,
        alt: `${BRAND_CONFIG.name} Online Internships & Practical Tech Training`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_CONFIG.name} — Online Internships & Training`,
    description:
      "Practical tech internships with 1-on-1 mentorship, QR-verified certificates, and placement support.",
    images: ["/images/showcase/hero-students.jpg"],
  },
  ...(SITE_CONFIG.seo.googleVerification
    ? { verification: { google: SITE_CONFIG.seo.googleVerification } }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="min-h-[100dvh] w-full overflow-x-hidden flex flex-col font-sans bg-[#F8FAFC] text-[#475569]">
        <JsonLd data={buildGlobalSchemas()} />
        <Providers>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#2563EB] focus:px-4 focus:py-2 focus:text-white"
          >
            Skip to main content
          </a>
          <Header />
          <main id="main-content" className="flex-1 w-full overflow-x-hidden">
            {children}
          </main>
          <Footer />
          <WhatsAppFloatingButton />
          <CookieConsentBanner />
        </Providers>
      </body>
    </html>
  );
}
