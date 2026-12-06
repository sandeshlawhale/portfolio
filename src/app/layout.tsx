import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono, Bebas_Neue } from "next/font/google";
import "./globals.css";

import { AppContextProvider } from "@/context/AppContext";
import CommandPalette from "@/components/command-palette/command-palette";
import AmongUsEasterEgg from "@/components/easter-egg/amoung-us";
import { Toaster } from "@/components/ui/sonner";
import AnalyticsTracker from "@/components/analytics/AnalyticsTracker";
import PageLoader from "@/components/ui/PageLoader";
import ThemeProvider from "@/components/theme/theme-provider";

// Display face: variable width + optical size for the big condensed headings
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

// Only the current page loader uses Bebas Neue. It goes when the loader is replaced in Phase 4.
const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas-neue",
  display: "swap",
});

const SITE_URL = "https://sandeshlawhale.vercel.app";
const SITE_NAME = "Sandesh Lawhale";
const SITE_DESCRIPTION =
  "Sandesh Lawhale is a full-stack web developer who designs and builds full-stack applications, with a growing focus on AI, LLMs and intelligent automation.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Sandesh Lawhale | Full-Stack Developer",
    template: "%s | Sandesh Lawhale",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Sandesh Lawhale | Full-Stack Developer",
    description: SITE_DESCRIPTION,
  },
  verification: {
    google: "kX7l5L1xPDTmTAgIyGNLK-bHMrFI_mvvbz3hVB9Xs2c",
  },
};

// Structured data: tells Google the site's name (shown instead of "Vercel")
// and who the site is about.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: ["sandeshlawhale", "Sandesh Lawhale Portfolio"],
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: SITE_NAME,
      url: SITE_URL,
      image: `${SITE_URL}/icon.png`,
      jobTitle: "Full-Stack Web Developer",
      sameAs: [
        "https://github.com/sandeshlawhale",
        "https://linkedin.com/in/lawhalesandesh",
        "https://x.com/lawhale_sandesh",
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="night"
      suppressHydrationWarning
      className={`${bricolage.variable} ${geist.variable} ${geistMono.variable} ${bebasNeue.variable} scrollbar`}
    >
      <body className="relative antialiased bg-bg text-primaryText">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <AppContextProvider>
            <PageLoader />
            <AnalyticsTracker />
            <AmongUsEasterEgg />
            {children}
            <CommandPalette />
            <Toaster />
          </AppContextProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
