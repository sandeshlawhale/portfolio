/**
 * Structured data for search engines, as a JSON-LD script. `<` is escaped so text from the
 * database (a project description, say) can never close the script tag early.
 */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
