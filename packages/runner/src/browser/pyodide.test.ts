/**
 * Specification of the Pyodide runner.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { vmWorker, type FakeWorker } from './fake-worker.ts';
import { PyodideRunner, pyodideWorkerSource } from './pyodide.ts';

/**
 * A stand-in for Pyodide that "runs" Python by echoing prints and raising
 * on the word `raise`.
 *
 * @returns A fake `loadPyodide`.
 */
function fakePyodideLoader() {
  return async () => {
    // Replaced by the worker through setStdout / setStdin.
    let stdout: ((text: string) => void) | undefined;
    let stdin: (() => string | undefined) | undefined;
    return {
      setStdout: (options: { batched: (text: string) => void }) => {
        stdout = options.batched;
      },
      setStderr: () => {},
      setStdin: (options: { stdin: () => string | undefined }) => {
        stdin = options.stdin;
      },
      runPythonAsync: async (code: string) => {
        if (code.includes('raise'))
          throw new Error('Traceback (most recent call last):\nValueError: mal');
        if (code.includes('input()')) stdout?.(`leído:${stdin?.() ?? ''}`);
        for (const match of code.matchAll(/print\("([^"]*)"\)/g)) stdout?.(match[1] ?? '');
      },
    };
  };
}

/**
 * Builds a runner whose workers run the real worker source in a vm with a
 * fake Pyodide.
 *
 * @returns The runner and the created workers.
 */
function setup() {
  const workers: FakeWorker[] = [];
  const runner = new PyodideRunner('https://tux.test/pyodide/', (source) => {
    const worker = vmWorker(
      source.replace(/import\("[^"]*"\)/, 'Promise.resolve({ loadPyodide })'),
      {
        loadPyodide: fakePyodideLoader(),
      },
    );
    workers.push(worker);
    return worker;
  });
  return { runner, workers };
}

describe('pyodideWorkerSource', () => {
  it('loads Pyodide from the self-hosted index URL', () => {
    expect(pyodideWorkerSource('https://tux.test/pyodide/')).toContain(
      'import("https://tux.test/pyodide/pyodide.mjs")',
    );
  });
});

describe('PyodideRunner', () => {
  it('runs Python and captures printed lines', async () => {
    const { runner } = setup();
    const result = await runner.execute({
      files: [{ name: 'main.py', content: 'print("hola")\nprint("adiós")' }],
    });

    expect(result).toMatchObject({
      ok: true,
      value: { stdout: 'hola\nadiós\n', stderr: '', exitCode: 0 },
    });
  });

  it('feeds stdin line by line', async () => {
    const { runner } = setup();
    const result = await runner.execute({
      files: [{ name: 'main.py', content: 'input()' }],
      stdin: 'ana\n',
    });

    expect(result.ok && result.value.stdout).toBe('leído:ana\n');
  });

  it('reports exceptions on stderr with exit code 1', async () => {
    const { runner } = setup();
    const result = await runner.execute({
      files: [{ name: 'main.py', content: 'raise ValueError("mal")' }],
    });

    expect(result).toMatchObject({ ok: true, value: { exitCode: 1 } });
    expect(result.ok && result.value.stderr).toContain('ValueError: mal');
  });

  it('keeps one warm worker across runs', async () => {
    const { runner, workers } = setup();
    await runner.execute({ files: [{ name: 'main.py', content: 'print("1")' }] });
    await runner.execute({ files: [{ name: 'main.py', content: 'print("2")' }] });

    expect(workers).toHaveLength(1);
  });

  it('replaces the worker after a cancelled run', async () => {
    const { runner, workers } = setup();
    const controller = new AbortController();
    const pending = runner.execute({
      files: [{ name: 'main.py', content: 'print("x")' }],
      signal: controller.signal,
    });
    controller.abort();

    expect(await pending).toEqual({ ok: false, error: { kind: 'cancelled' } });
    expect(workers[0]?.terminated).toBe(true);
    await runner.execute({ files: [{ name: 'main.py', content: 'print("y")' }] });
    expect(workers).toHaveLength(2);
  });
});
