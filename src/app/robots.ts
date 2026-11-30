import type { MetadataRoute } from "next";

const BASE_URL = "https://sandeshlawhale.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/login", "/draft", "/api"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
