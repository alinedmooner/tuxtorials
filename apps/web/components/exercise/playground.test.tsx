/**
 * Specification of the exercise playground.
 *
 * @packageDocumentation
 */
import { err, ok } from '@tuxtorials/result';
import { RunnerRegistry, type Runner } from '@tuxtorials/runner';
import { fakeRunner } from '@tuxtorials/runner/testing';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Playground, type PlaygroundProps } from './playground';

/** Output of a successful program. */
const output = (stdout: string) => ({ stdout, stderr: '', exitCode: 0, durationMs: 12 });

/**
 * Renders the playground with a single runner.
 *
 * @param runner - Runner for the exercise runtime.
 * @param props - Prop overrides.
 * @returns The user-event instance.
 */
function setup(runner: Runner, props: Partial<PlaygroundProps> = {}) {
  const registry = new RunnerRegistry().register(runner);
  render(
    <Playground
      lessonKey="python/f/m/l"
      runtime="pyodide"
      exercise={{
        starter: 'print("hola")',
        solution: 'print("Hola, mundo")',
        filename: 'main.py',
        tests: [{ name: 'Muestra el saludo', stdout: 'Hola, mundo\n', hidden: false }],
      }}
      resolveRunner={(runtime) => registry.resolve(runtime)}
      {...props}
    />,
  );
  return userEvent.setup();
}

describe('Playground', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the starter code in a labelled editor', () => {
    setup(fakeRunner('pyodide'));

    expect(
      screen.getByRole('textbox', { name: 'Código del ejercicio (Python)' }),
    ).toHaveTextContent('print("hola")');
  });

  it('runs the code and shows its output', async () => {
    const runner = fakeRunner('pyodide', () => ok(output('hola\n')));
    const user = setup(runner);

    await user.click(screen.getByRole('button', { name: 'Ejecutar' }));

    expect(await screen.findByText('hola')).toBeInTheDocument();
    expect(runner.calls[0]?.files).toEqual([{ name: 'main.py', content: 'print("hola")' }]);
  });

  it('checks the tests and explains a failure', async () => {
    const user = setup(fakeRunner('pyodide', () => ok(output('hola\n'))));

    await user.click(screen.getByRole('button', { name: 'Comprobar' }));

    const results = await screen.findByRole('list', { name: 'Resultados de los tests' });
    expect(within(results).getByText('Muestra el saludo')).toBeInTheDocument();
    expect(screen.getByText('0 de 1 tests superados.')).toBeInTheDocument();
    expect(within(results).getByText('Hola, mundo')).toBeInTheDocument();
  });

  it('celebrates quietly when every test passes', async () => {
    const user = setup(fakeRunner('pyodide', () => ok(output('Hola, mundo\n'))));

    await user.click(screen.getByRole('button', { name: 'Comprobar' }));

    expect(await screen.findByText('1 de 1 tests superados.')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent('Ejercicio completado.');
  });

  it('explains timeouts in plain words', async () => {
    const user = setup(fakeRunner('pyodide', () => err({ kind: 'timeout', limitMs: 10_000 })));

    await user.click(screen.getByRole('button', { name: 'Ejecutar' }));

    expect(await screen.findByText(/tardó más de 10 s/)).toBeInTheDocument();
  });

  it('resets to the starter code and reveals the solution on request', async () => {
    const user = setup(fakeRunner('pyodide'));

    await user.click(screen.getByRole('button', { name: 'Ver solución' }));
    const dialog = screen.getByRole('dialog', { name: 'Solución' });
    expect(within(dialog).getByRole('textbox', { name: 'Solución (Python)' })).toHaveTextContent(
      'print("Hola, mundo")',
    );
    await user.click(within(dialog).getByRole('button', { name: 'Cerrar' }));

    await user.click(screen.getByRole('button', { name: 'Reiniciar' }));
    expect(
      screen.getByRole('textbox', { name: 'Código del ejercicio (Python)' }),
    ).toHaveTextContent('print("hola")');
  });

  it('grades on the server when a grader is given', async () => {
    const grade = vi.fn<NonNullable<PlaygroundProps['grade']>>(async () =>
      ok({
        ...output('Hola, mundo\n'),
        passed: true,
        tests: [{ name: 'Oculto', passed: true, hidden: true }],
      }),
    );
    const runner = fakeRunner('pyodide');
    const user = setup(runner, { grade });

    await user.click(screen.getByRole('button', { name: 'Comprobar' }));

    expect(grade).toHaveBeenCalledWith('print("hola")');
    expect(runner.calls).toHaveLength(0);
    expect(await screen.findByText('1 de 1 tests superados.')).toBeInTheDocument();
  });

  it('says when a runtime cannot run here yet', () => {
    setup(fakeRunner('pyodide'), { runtime: 'sandbox-java' });

    expect(screen.getByText(/Java todavía no se puede ejecutar/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ejecutar' })).toBeDisabled();
  });
});
