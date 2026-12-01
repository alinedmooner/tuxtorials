/**
 * Learner-facing wording for execution errors and results.
 *
 * @packageDocumentation
 */
import type { Runtime } from '@tuxtorials/content';
import { LANGUAGE_NAMES } from '@tuxtorials/editor';
import type { RunError } from '@tuxtorials/runner';

/** Default entry file name of each runtime. */
export const DEFAULT_FILENAMES: Record<Runtime, string> = {
  'browser-ts': 'main.ts',
  pyodide: 'main.py',
  'sandbox-java': 'Main.java',
  'sandbox-rust': 'main.rs',
  'sandbox-go': 'main.go',
  linux: 'script.sh',
};

/**
 * Explains an execution error in plain Spanish.
 *
 * @param error - The error.
 * @param runtime - Runtime of the exercise.
 * @returns One or two sentences.
 */
export function describeRunError(error: RunError, runtime: Runtime): string {
  switch (error.kind) {
    case 'timeout':
      return `El programa tardó más de ${Math.round(error.limitMs / 1000)} s y se detuvo. Revisa si hay un bucle que no termina.`;
    case 'unavailable':
      return `${LANGUAGE_NAMES[runtime]} todavía no se puede ejecutar aquí. Lee la solución mientras tanto.`;
    case 'rate-limited':
      return `Has hecho muchas ejecuciones seguidas. Vuelve a intentarlo en ${Math.ceil(error.retryAfterMs / 1000)} s.`;
    case 'unauthorized':
      return 'Inicia sesión para ejecutar este ejercicio.';
    case 'cancelled':
      return 'Ejecución detenida.';
    case 'internal':
      return `No se pudo ejecutar el programa: ${error.message}`;
  }
}

/**
 * Summarises test verdicts.
 *
 * @param passed - Tests passed.
 * @param total - Tests run.
 * @returns e.g. `2 de 3 tests superados.`
 */
export function summariseTests(passed: number, total: number): string {
  return `${passed} de ${total} tests superados.`;
}
