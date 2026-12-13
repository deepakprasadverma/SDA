import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { BRAND_CONFIG } from "@/config/brand";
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
  themeColor: "#FFFFFF",
};

export const metadata: Metadata = {
  metadataBase: new URL(BRAND_CONFIG.siteUrl),
  title: {
    default: `${BRAND_CONFIG.name} | Online Internships, Practical Training & Digital Services`,
    template: `%s | ${BRAND_CONFIG.name}`,
  },
  description:
    "Hands-on 1, 2, and 3-month online internships and technical training programs across Web Dev, AI, Data Science, Cloud, Cyber Security, EV, VLSI, and more with 1-to-1 mentorship and QR-verified certificates.",
  openGraph: {
    type: "website",
    title: `${BRAND_CONFIG.name} — Industry-Ready Online Internships & Digital Services`,
    description:
      "Learn practical tech skills, submit guided capstone projects, earn verifiable certificates, and partner for custom software solutions.",
    siteName: BRAND_CONFIG.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_CONFIG.name} — Online Internships & Training`,
    description:
      "Practical tech internships with 1-on-1 mentorship, verified certificates, and placement drives.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="min-h-[100dvh] w-full overflow-x-hidden flex flex-col font-sans bg-white text-slate-900">
        <Providers>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white"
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
