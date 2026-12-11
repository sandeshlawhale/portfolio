import type { Metadata } from "next";
import JsonLd from "@/components/seo/json-ld";
import { PERSON_ID, WEBSITE_ID, absoluteUrl, breadcrumbs, pageMetadata } from "@/utils/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Get in touch with Sandesh Lawhale about full-stack roles, freelance projects or collaborations on web apps and AI products.",
  path: "/contact",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "ContactPage",
              "@id": `${absoluteUrl("/contact")}#page`,
              url: absoluteUrl("/contact"),
              name: "Contact Sandesh Lawhale",
              isPartOf: { "@id": WEBSITE_ID },
              about: { "@id": PERSON_ID },
            },
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "Contact", path: "/contact" },
            ]),
          ],
        }}
      />
      {children}
    </>
  );
}
