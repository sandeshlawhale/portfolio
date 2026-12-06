const looksLikeHtml = (s: string) => /<(p|h\d|ul|ol|li|blockquote|pre)[\s>]/.test(s);

/** Text written in the admin's rich-text editor (trusted content), or plain text split into paragraphs. */
export default function RichText({ html, className = "" }: { html: string; className?: string }) {
  if (looksLikeHtml(html)) {
    return <div className={`tiptap-rendered-content case-prose ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return (
    <div className={`tiptap-rendered-content case-prose ${className}`}>
      {html
        .split(/\n{2,}/)
        .filter(Boolean)
        .map((para, i) => (
          <p key={i}>{para}</p>
        ))}
    </div>
  );
}

export const hasText = (html?: string) => !!html && html.replace(/<[^>]*>|&nbsp;/g, "").trim().length > 0;
