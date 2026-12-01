/**
 * Renders a JSON-LD document in a `<script>` element.
 *
 * @packageDocumentation
 */
import { serializeJsonLd, type JsonLd as JsonLdData } from '@/lib/seo/json-ld';

/**
 * Structured data script.
 *
 * @param props - Component props.
 * @param props.data - JSON-LD object.
 * @returns A `<script type="application/ld+json">`.
 */
export function JsonLd({ data }: { data: JsonLdData }) {
  // oxlint-disable-next-line react/no-danger -- JSON-LD must be raw JSON; serializeJsonLd escapes `<`.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
