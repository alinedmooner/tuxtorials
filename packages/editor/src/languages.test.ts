/**
 * Specification of the language extension factory.
 *
 * @packageDocumentation
 */
import { RUNTIMES } from '@tuxtorials/content';
import { describe, expect, it } from 'vitest';

import { languageFor, LANGUAGE_NAMES } from './languages.ts';

describe('languageFor', () => {
  it('provides a language extension for every runtime', () => {
    for (const runtime of RUNTIMES) expect(languageFor(runtime)).toBeTruthy();
  });

  it('names the language of each runtime for labels', () => {
    expect(LANGUAGE_NAMES['browser-ts']).toBe('TypeScript');
    expect(LANGUAGE_NAMES.pyodide).toBe('Python');
    expect(LANGUAGE_NAMES.linux).toBe('Bash');
  });
});
