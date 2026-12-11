import type { Metadata, Viewport } from "next";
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
import JsonLd from "@/components/seo/json-ld";
import { PERSON_ID, SITE_DESCRIPTION, SITE_NAME, SITE_URL, TWITTER_HANDLE, WEBSITE_ID } from "@/utils/seo";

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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Sandesh Lawhale | Full-Stack Developer",
    template: "%s | Sandesh Lawhale",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  // Let Google show large image previews and full snippets for every page
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_IN",
    title: "Sandesh Lawhale | Full-Stack Developer",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    site: TWITTER_HANDLE,
    creator: TWITTER_HANDLE,
  },
  formatDetection: { telephone: false, email: false, address: false },
  verification: {
    google: "kX7l5L1xPDTmTAgIyGNLK-bHMrFI_mvvbz3hVB9Xs2c",
  },
};

// The browser's toolbar and tab strip pick up the page background, night or day
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0d0e11" },
    { media: "(prefers-color-scheme: light)", color: "#f1f1ee" },
  ],
  colorScheme: "dark light",
};

// Structured data: tells Google the site's name (shown instead of "Vercel")
// and who the site is about. Every page's own data points back to these two ids.
const jsonLd = {
  "@graph": [
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: ["sandeshlawhale", "Sandesh Lawhale Portfolio"],
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": PERSON_ID },
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: SITE_NAME,
      url: SITE_URL,
      image: `${SITE_URL}/icon.png`,
      description: SITE_DESCRIPTION,
      jobTitle: "Full-Stack Web Developer",
      address: { "@type": "PostalAddress", addressLocality: "Nagpur", addressRegion: "Maharashtra", addressCountry: "IN" },
      knowsAbout: ["Full-stack web development", "Next.js", "React", "TypeScript", "Node.js", "MongoDB", "LLM applications", "Automation"],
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
        <JsonLd data={jsonLd} />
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
