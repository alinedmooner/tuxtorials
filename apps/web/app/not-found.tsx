/**
 * 404 page.
 *
 * @packageDocumentation
 */
import Link from 'next/link';

/**
 * Not-found page.
 *
 * @returns The page content.
 */
export default function NotFound() {
  return (
    <section className="al-container al-stack" style={{ paddingBlock: 'var(--space-24)' }}>
      <p className="al-eyebrow">404</p>
      <h1>No encuentro esta página.</h1>
      <p>
        <Link href="/">Volver al inicio</Link>
      </p>
    </section>
  );
}
