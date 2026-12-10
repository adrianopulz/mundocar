/**
 * Renders Schema.org data as <script type="application/ld+json"> in the server HTML.
 * `<` is escaped so CMS text can never close the script tag (Next docs: guides/json-ld).
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
