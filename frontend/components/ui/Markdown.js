import ReactMarkdown from 'react-markdown';

/**
 * Renders CMS Markdown. Raw HTML is NOT enabled (no rehype-raw), so editors can
 * never inject scripts; unsafe link protocols are stripped by react-markdown.
 */
export default function Markdown({ children }) {
  if (!children) return null;
  return (
    <div className="prose-content">
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}
