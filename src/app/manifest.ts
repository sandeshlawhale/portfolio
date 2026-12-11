import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/utils/seo";

/** Name, colours and icons for when the site is saved to a phone's home screen or installed. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} | Full-Stack Developer`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#0d0e11",
    theme_color: "#0d0e11",
    icons: [
      { src: "/icon.png", sizes: "256x256", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
