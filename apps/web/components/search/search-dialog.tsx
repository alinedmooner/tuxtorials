'use client';
/**
 * Search: a header button (and Ctrl/⌘+K) that opens a dialog querying
 * `/api/search` as the learner types.
 *
 * @packageDocumentation
 */
import { Dialog, IconButton, Input, Loader } from '@tuxtorials/ui';
import type { Route } from 'next';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import styles from './search-dialog.module.css';

/** A result returned by the search API. */
interface SearchResult {
  /** Unique id. */
  id: string;
  /** Target URL (a lesson, or a heading inside it). */
  url: string;
  /** `page`, `heading` or `text`. */
  type: string;
  /** Text to show. */
  content: string;
}

/** Milliseconds to wait after the last keystroke before querying. */
const DEBOUNCE_MS = 150;

/**
 * Search button and dialog.
 *
 * @returns The trigger and, when open, the dialog.
 */
export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    /**
     * Opens the dialog with Ctrl+K or ⌘+K.
     *
     * @param event - Keyboard event.
     */
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (!term) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/search?query=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        setResults((await response.json()) as SearchResult[]);
      } catch (error) {
        if ((error as Error).name !== 'AbortError') setResults([]);
      } finally {
        setLoading(false);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  /** Closes the dialog and clears the search. */
  const close = () => {
    setOpen(false);
    setQuery('');
    setResults(null);
  };

  const term = query.trim();

  return (
    <>
      <IconButton icon="search" label="Buscar" onClick={() => setOpen(true)} />
      <Dialog open={open} onClose={close} title="Buscar lecciones" size="lg">
        <Input
          type="search"
          label="Buscar"
          prefix="search"
          placeholder="Variables, bucles, préstamos…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
        />
        <div className={styles.results} aria-live="polite">
          {loading ? <Loader label="Buscando" /> : null}
          {!loading && term && results?.length === 0 ? <p>Sin resultados para «{term}».</p> : null}
          {term && results && results.length > 0 ? (
            <ul className={styles.list}>
              {results.map((result) => (
                <li key={result.id} data-type={result.type}>
                  <Link href={result.url as Route} onClick={close} className={styles.result}>
                    {result.content}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Dialog>
    </>
  );
}
