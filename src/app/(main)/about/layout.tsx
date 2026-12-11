import type { Metadata } from "next";
import JsonLd from "@/components/seo/json-ld";
import { PERSON_ID, WEBSITE_ID, absoluteUrl, breadcrumbs, pageMetadata } from "@/utils/seo";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "About Sandesh Lawhale, a full-stack developer from Nagpur, India: background, experience, and how the work gets built.",
  path: "/about",
  type: "profile",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "ProfilePage",
              "@id": `${absoluteUrl("/about")}#page`,
              url: absoluteUrl("/about"),
              name: "About Sandesh Lawhale",
              isPartOf: { "@id": WEBSITE_ID },
              mainEntity: { "@id": PERSON_ID },
            },
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "About", path: "/about" },
            ]),
          ],
        }}
      />
      {children}
    </>
  );
}
