import type { Metadata } from "next";
import JsonLd from "@/components/seo/json-ld";
import { PERSON_ID, WEBSITE_ID, absoluteUrl, breadcrumbs, pageMetadata } from "@/utils/seo";

export const metadata: Metadata = pageMetadata({
  title: "Testimonials",
  description:
    "What clients and colleagues say about working with Sandesh Lawhale on web apps, AI products and mobile apps.",
  path: "/testimonials",
});

// Plain page data only: Google doesn't allow review stars for reviews a site publishes about itself
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${absoluteUrl("/testimonials")}#page`,
              url: absoluteUrl("/testimonials"),
              name: "Testimonials for Sandesh Lawhale",
              isPartOf: { "@id": WEBSITE_ID },
              about: { "@id": PERSON_ID },
            },
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "Testimonials", path: "/testimonials" },
            ]),
          ],
        }}
      />
      {children}
    </>
  );
}
