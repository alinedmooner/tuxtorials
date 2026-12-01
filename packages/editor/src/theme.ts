/**
 * CodeMirror theme built on the design system's CSS custom properties, so the
 * editor follows `[data-theme]` without a second theme object.
 *
 * @packageDocumentation
 */
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import type { Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { tags } from '@lezer/highlight';

/** Editor chrome: surfaces, caret, selection, gutters and focus ring. */
const chrome = EditorView.theme({
  '&': {
    color: 'var(--text-body)',
    backgroundColor: 'var(--surface-card)',
    fontSize: 'var(--text-sm)',
  },
  '&.cm-focused': { outline: 'var(--focus-outline)', outlineOffset: 'var(--focus-offset)' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: 'var(--leading-relaxed)' },
  '.cm-content': {
    caretColor: 'var(--text-body)',
    padding: 'var(--space-3) 0',
    fontVariantLigatures: 'none',
  },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--text-body)' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
    backgroundColor: 'var(--surface-tone-hover) !important',
  },
  '.cm-gutters': {
    color: 'var(--text-tertiary)',
    backgroundColor: 'var(--surface-card)',
    borderRight: 'var(--hairline)',
  },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--surface-tone)' },
});

/**
 * Syntax colours. The brand is monochrome, so structure is carried by weight
 * and the neutral ramp; strings and numbers take the functional hues' text
 * tokens, which meet contrast in both themes.
 */
const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.moduleKeyword], fontWeight: '600' },
  {
    tag: [tags.comment, tags.lineComment, tags.blockComment],
    color: 'var(--text-tertiary)',
    fontStyle: 'italic',
  },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--success-fg)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--warning-fg)' },
  { tag: [tags.typeName, tags.className], color: 'var(--text-secondary)', fontWeight: '600' },
  {
    tag: [tags.function(tags.variableName), tags.function(tags.propertyName)],
    textDecoration: 'none',
  },
]);

/** The complete editor theme. */
export const editorTheme: Extension = [chrome, syntaxHighlighting(highlight)];
