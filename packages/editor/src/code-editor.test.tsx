/**
 * Specification of the CodeEditor component.
 *
 * @packageDocumentation
 */
import { act, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { CodeEditor, type CodeEditorHandle } from './code-editor.tsx';

describe('CodeEditor', () => {
  it('renders an accessible multiline textbox with the initial code', () => {
    render(
      <CodeEditor runtime="pyodide" label="Código del ejercicio" defaultValue={'print("hola")'} />,
    );
    const textbox = screen.getByRole('textbox', { name: 'Código del ejercicio' });

    expect(textbox).toHaveAttribute('aria-multiline', 'true');
    expect(textbox).toHaveTextContent('print("hola")');
  });

  it('reports edits and exposes the current value through its handle', () => {
    const onChange = vi.fn<(value: string) => void>();
    const ref = createRef<CodeEditorHandle>();
    render(
      <CodeEditor
        ref={ref}
        runtime="browser-ts"
        label="Código"
        defaultValue="let a = 1;"
        onChange={onChange}
      />,
    );

    act(() => ref.current?.setValue('let a = 2;'));

    expect(ref.current?.getValue()).toBe('let a = 2;');
    expect(onChange).toHaveBeenLastCalledWith('let a = 2;');
  });

  it('can be read-only', () => {
    render(<CodeEditor runtime="linux" label="Solución" defaultValue="ls" readOnly />);

    expect(screen.getByRole('textbox', { name: 'Solución' })).toHaveAttribute(
      'aria-readonly',
      'true',
    );
  });
});
