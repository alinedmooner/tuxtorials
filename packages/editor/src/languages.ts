/**
 * Factory of CodeMirror language support per lesson runtime.
 *
 * @packageDocumentation
 */
import { go } from '@codemirror/lang-go';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { rust } from '@codemirror/lang-rust';
import { StreamLanguage } from '@codemirror/language';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import type { Extension } from '@codemirror/state';
import type { Runtime } from '@tuxtorials/content';

/** Human name of the language each runtime executes. */
export const LANGUAGE_NAMES: Record<Runtime, string> = {
  'browser-ts': 'TypeScript',
  pyodide: 'Python',
  'sandbox-java': 'Java',
  'sandbox-rust': 'Rust',
  'sandbox-go': 'Go',
  linux: 'Bash',
};

/** Builders of the language extension of each runtime. */
const FACTORIES: Record<Runtime, () => Extension> = {
  'browser-ts': () => javascript({ typescript: true }),
  pyodide: () => python(),
  'sandbox-java': () => java(),
  'sandbox-rust': () => rust(),
  'sandbox-go': () => go(),
  linux: () => StreamLanguage.define(shell),
};

/**
 * Creates the syntax support for a runtime's language.
 *
 * @param runtime - Lesson runtime.
 * @returns A CodeMirror extension.
 */
export function languageFor(runtime: Runtime): Extension {
  return FACTORIES[runtime]();
}
