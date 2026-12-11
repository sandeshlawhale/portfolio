import type { Metadata } from "next";

export const SITE_URL = "https://sandeshlawhale.vercel.app";
export const SITE_NAME = "Sandesh Lawhale";
export const SITE_DESCRIPTION =
  "Sandesh Lawhale is a full-stack developer who builds web apps, lately with LLMs and automation built in.";
export const TWITTER_HANDLE = "@lawhale_sandesh";

/** Stable ids so every page's structured data points at the same site and person. */
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PERSON_ID = `${SITE_URL}/#person`;

export const absoluteUrl = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);

type PageMeta = {
  /** Short title; the layout's template adds " | Sandesh Lawhale" in the browser tab. */
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  /** Use the title as it is, without the template (the home page). */
  absoluteTitle?: boolean;
  modifiedTime?: string;
  noindex?: boolean;
  /** The page has its own opengraph-image file (case studies); otherwise the site-wide card is used. */
  ownImage?: boolean;
};

/** The site-wide share card from app/opengraph-image.tsx. A page that sets its own openGraph
 * replaces the inherited one whole, image included, so it has to be named again here. */
const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Sandesh Lawhale, full-stack developer building AI products",
};

/**
 * Everything one page needs for search results and link previews: its title and description,
 * the canonical address, and its own Open Graph and X card. Without this, a page inherits the
 * home page's preview, so sharing /about would show the home page's title and link.
 */
export function pageMetadata({ title, description, path, type = "website", absoluteTitle, modifiedTime, noindex, ownImage }: PageMeta): Metadata {
  const full = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const images = ownImage ? {} : { images: [SHARE_IMAGE] };
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: SITE_NAME,
      locale: "en_IN",
      title: full,
      description,
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
      ...images,
    },
    twitter: {
      card: "summary_large_image",
      site: TWITTER_HANDLE,
      creator: TWITTER_HANDLE,
      title: full,
      description,
      ...images,
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** A breadcrumb trail for structured data, from the home page down. */
export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: absoluteUrl(t.path),
    })),
  };
}
