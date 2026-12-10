import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { AppContextProvider } from "@/context/AppContext";
import LazyGlobals from "@/components/lazy-globals";
import { Toaster } from "@/components/ui/sonner";
import AnalyticsTracker from "@/components/analytics/AnalyticsTracker";
import BootLoader from "@/components/boot/boot-loader";
import ThemeProvider from "@/components/theme/theme-provider";
import MotionProvider from "@/components/motion/motion-provider";
import PageTransition from "@/components/transition/page-transition";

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

// Runs before paint: skip the boot loader after the first page of a session, when reduced motion is on,
// or on the admin and sign-in pages (a tool shouldn't make its owner wait)
const bootScript = `try{if(sessionStorage.getItem("booted")||/^\\/(admin|login)(\\/|$)/.test(location.pathname)||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.booted="1"}catch(e){}`;

const SITE_URL = "https://sandeshlawhale.vercel.app";
const SITE_NAME = "Sandesh Lawhale";
const SITE_DESCRIPTION =
  "Sandesh Lawhale is a full-stack developer who builds web apps, lately with LLMs and automation built in.";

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
      className={`${bricolage.variable} ${geist.variable} ${geistMono.variable} scrollbar`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="relative antialiased bg-bg text-primaryText">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <MotionProvider>
            <AppContextProvider>
              <BootLoader />
              <AnalyticsTracker />
              {children}
              <PageTransition />
              <LazyGlobals />
              <Toaster />
            </AppContextProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
