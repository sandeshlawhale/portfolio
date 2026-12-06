/** "Smart Invoice AI" -> "smart-invoice-ai" */
export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** A project's URL slug: the saved one, or one made from its name (older projects have none saved). */
export const projectSlug = (p: { slug?: string; name: string }) => (p.slug && slugify(p.slug)) || slugify(p.name);
