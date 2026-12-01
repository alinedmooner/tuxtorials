'use client';
/**
 * Keeps the learner's code for each lesson in `localStorage`, so a reload
 * never loses work. Progress in the database comes later; this is the
 * offline-first layer.
 *
 * @packageDocumentation
 */
import { useCallback, useMemo } from 'react';

/**
 * Storage key of a lesson's code.
 *
 * @param lessonKey - Lesson key.
 * @returns The key.
 */
const storageKey = (lessonKey: string) => `tuxtorials:code:${lessonKey}`;

/** What {@link useStoredCode} returns. */
export interface StoredCode {
  /** Code to start the editor with: the saved code or the starter. */
  initial: string;
  /** Saves the current code. */
  save: (code: string) => void;
  /** Forgets the saved code (after "reset"). */
  clear: () => void;
}

/**
 * Reads and writes the saved code of a lesson.
 *
 * @param lessonKey - Lesson key.
 * @param starter - Starter code of the exercise.
 * @returns The initial code and the save/clear actions.
 */
export function useStoredCode(lessonKey: string, starter: string): StoredCode {
  const initial = useMemo(() => {
    try {
      return localStorage.getItem(storageKey(lessonKey)) ?? starter;
    } catch {
      return starter;
    }
  }, [lessonKey, starter]);

  const save = useCallback(
    (code: string) => {
      try {
        localStorage.setItem(storageKey(lessonKey), code);
      } catch {
        // Storage full or blocked: the code stays in the editor.
      }
    },
    [lessonKey],
  );

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(storageKey(lessonKey));
    } catch {
      // Nothing to forget.
    }
  }, [lessonKey]);

  return { initial, save, clear };
}
