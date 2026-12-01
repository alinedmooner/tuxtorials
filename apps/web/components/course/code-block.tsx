'use client';
/**
 * Code block for lesson content: Shiki's highlighted `<pre>` with a language
 * label and a copy button.
 *
 * @packageDocumentation
 */
import { IconButton } from '@tuxtorials/ui';
import { useRef, useState, type ComponentProps } from 'react';

import styles from './code-block.module.css';

/** Props of {@link CodeBlock}: the attributes Shiki puts on `<pre>`. */
export type CodeBlockProps = ComponentProps<'pre'> & {
  /** Language set by the Shiki transformer in `source.config.ts`. */
  'data-language'?: string;
  /** Language icon markup fumadocs attaches; not rendered. */
  icon?: unknown;
};

/**
 * Highlighted code with a copy action.
 *
 * @param props - See {@link CodeBlockProps}.
 * @returns A figure with the toolbar and the code.
 */
export function CodeBlock({ children, className, icon: _icon, ...rest }: CodeBlockProps) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const language = rest['data-language'];

  /** Copies the code text and announces it for a moment. */
  const copy = async () => {
    await navigator.clipboard.writeText(ref.current?.textContent ?? '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <figure className={styles.block}>
      <figcaption className={styles.bar}>
        <span className="al-mono">{language}</span>
        <span role="status" className={styles.status}>
          {copied ? 'Copiado' : ''}
        </span>
        <IconButton
          icon={copied ? 'check' : 'copy'}
          label="Copiar código"
          size="sm"
          onClick={copy}
        />
      </figcaption>
      <pre ref={ref} className={[styles.pre, className].filter(Boolean).join(' ')} {...rest}>
        {children}
      </pre>
    </figure>
  );
}
