/**
 * Breadcrumbs: the path from the catalogue to the current page.
 *
 * @packageDocumentation
 */
import type { Route } from 'next';
import Link from 'next/link';

import styles from './breadcrumbs.module.css';

/** One step of the path; the last one has no `href`. */
export interface Crumb {
  /** Visible text. */
  label: string;
  /** Link target; omit for the current page. */
  href?: Route;
}

/**
 * Breadcrumb trail.
 *
 * @param props - Component props.
 * @param props.items - Steps from the root to the current page.
 * @returns A labelled `<nav>` with an ordered list.
 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Ruta" className={styles.crumbs}>
      <ol>
        {items.map((item) =>
          item.href ? (
            <li key={item.label}>
              <Link href={item.href}>{item.label}</Link>
            </li>
          ) : (
            <li key={item.label} aria-current="page">
              {item.label}
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
