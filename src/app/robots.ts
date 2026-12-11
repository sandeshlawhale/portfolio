import type { MetadataRoute } from "next";
import { SITE_URL as BASE_URL } from "@/utils/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/login", "/api"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
