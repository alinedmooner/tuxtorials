/**
 * Table of contents of a lesson, from the headings fumadocs extracts.
 *
 * @packageDocumentation
 */
import type { ReactNode } from 'react';

import styles from './toc.module.css';

/** A heading of the lesson. */
export interface TocItem {
  /** Heading text (may contain inline markup). */
  title: ReactNode;
  /** Anchor, e.g. `#inferencia`. */
  url: string;
  /** Heading level (2 for `##`). */
  depth: number;
}

/**
 * Lesson table of contents.
 *
 * @param props - Component props.
 * @param props.items - Headings in document order.
 * @returns A labelled `<nav>`, or nothing without headings.
 */
export function Toc({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null;
  return (
    <nav aria-label="En esta lección" className={styles.toc}>
      <p className="al-eyebrow">En esta lección</p>
      <ul>
        {items.map((item) => (
          <li key={item.url} data-depth={item.depth}>
            <a href={item.url}>{item.title}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
