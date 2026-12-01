'use client';
/**
 * CodeEditor: the facade the app uses instead of CodeMirror directly. It owns
 * the editor view, applies the language for the lesson runtime and the
 * design system theme, and exposes a small imperative handle.
 *
 * @packageDocumentation
 */
import { indentWithTab } from '@codemirror/commands';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import type { Runtime } from '@tuxtorials/content';
import { basicSetup } from 'codemirror';
import { useEffect, useEffectEvent, useId, useImperativeHandle, useRef, type Ref } from 'react';

import { languageFor } from './languages.ts';
import { editorTheme } from './theme.ts';

/** Imperative API of the editor. */
export interface CodeEditorHandle {
  /** Returns the current code. */
  getValue: () => string;
  /** Replaces the whole document (e.g. "reset to starter"). */
  setValue: (value: string) => void;
  /** Moves the keyboard focus into the editor. */
  focus: () => void;
}

/** Props of {@link CodeEditor}. */
export interface CodeEditorProps {
  /** Runtime of the lesson; picks the language. */
  runtime: Runtime;
  /** Accessible name of the editor. */
  label: string;
  /** Initial code. Later changes of this prop are ignored; use the handle. */
  defaultValue: string;
  /** Called with the full code after every change. */
  onChange?: (value: string) => void;
  /** Disallows editing. */
  readOnly?: boolean;
  /** Imperative handle. */
  ref?: Ref<CodeEditorHandle>;
  /** Extra class names of the wrapper. */
  className?: string | undefined;
}

/**
 * Code editor for exercises.
 *
 * Tab indents inside the editor; to keep keyboard users from being trapped,
 * Escape followed by Tab moves the focus out, and the hint says so.
 *
 * @param props - See {@link CodeEditorProps}.
 * @returns The editor and its keyboard hint.
 */
export function CodeEditor({
  runtime,
  label,
  defaultValue,
  onChange,
  readOnly = false,
  ref,
  className,
}: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const hintId = useId();
  const emitChange = useEffectEvent((value: string) => onChange?.(value));
  // The document belongs to CodeMirror after mount; `defaultValue` is only the
  // starting point, so later changes must not rebuild the view (that would
  // lose the cursor and the undo history).
  const initialValue = useRef(defaultValue);

  useEffect(() => {
    if (!host.current) return;
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initialValue.current,
        extensions: [
          basicSetup,
          keymap.of([indentWithTab]),
          languageFor(runtime),
          editorTheme,
          // Wrapping keeps the editor from becoming a horizontally scrollable
          // region (unreachable by keyboard) and reads better on phones.
          EditorView.lineWrapping,
          EditorState.readOnly.of(readOnly),
          EditorView.editable.of(!readOnly),
          EditorView.contentAttributes.of({
            'aria-label': label,
            'aria-describedby': hintId,
            ...(readOnly ? { 'aria-readonly': 'true' } : {}),
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) emitChange(update.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = editor;
    return () => {
      editor.destroy();
      view.current = null;
    };
  }, [runtime, label, readOnly, hintId]);

  useImperativeHandle(
    ref,
    () => ({
      getValue: () => view.current?.state.doc.toString() ?? '',
      setValue: (value: string) => {
        const editor = view.current;
        if (!editor) return;
        editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: value } });
      },
      focus: () => view.current?.focus(),
    }),
    [],
  );

  return (
    <div className={className}>
      <div ref={host} />
      <p id={hintId} className="al-visually-hidden">
        {readOnly
          ? 'Código de solo lectura.'
          : 'Tab indenta. Pulsa Esc y luego Tab para salir del editor.'}
      </p>
    </div>
  );
}
