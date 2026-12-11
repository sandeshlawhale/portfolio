import React from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/utils/seo";

// A placeholder until there are posts: kept out of search results so it isn't indexed as a thin page
export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description: "Writing by Sandesh Lawhale, coming soon.",
  path: "/blogs",
  noindex: true,
});

const Blog = () => {
  return <div>Blog</div>;
};

export default Blog;
