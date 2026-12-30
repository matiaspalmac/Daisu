/** Structured data for search engines. "<" is escaped so that no text can close the script. */
export default function JsonLd({ data }: { data: object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replaceAll('<', '\\u003c') }} />;
}
