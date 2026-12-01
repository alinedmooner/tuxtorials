/**
 * Specification of the per-lesson code persistence hook.
 *
 * @packageDocumentation
 */
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { useStoredCode } from './use-stored-code';

describe('useStoredCode', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('starts from the starter code', () => {
    const { result } = renderHook(() => useStoredCode('py/f/m/l', 'print()'));

    expect(result.current.initial).toBe('print()');
  });

  it('restores the code saved for the lesson', () => {
    localStorage.setItem('tuxtorials:code:py/f/m/l', 'print("mío")');
    const { result } = renderHook(() => useStoredCode('py/f/m/l', 'print()'));

    expect(result.current.initial).toBe('print("mío")');
  });

  it('saves edits and forgets them on reset', () => {
    const { result } = renderHook(() => useStoredCode('py/f/m/l', 'print()'));

    act(() => result.current.save('x = 1'));
    expect(localStorage.getItem('tuxtorials:code:py/f/m/l')).toBe('x = 1');
    act(() => result.current.clear());
    expect(localStorage.getItem('tuxtorials:code:py/f/m/l')).toBeNull();
  });
});
