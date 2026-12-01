/**
 * Specification of the in-browser TypeScript runner.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { vmWorker, type FakeWorker } from './fake-worker.ts';
import { BrowserTypeScriptRunner, transpileTypeScript } from './typescript.ts';

/**
 * Builds a runner whose workers run in a Node vm.
 *
 * @returns The runner and the workers it created.
 */
function setup() {
  const workers: FakeWorker[] = [];
  const runner = new BrowserTypeScriptRunner((source) => {
    const worker = vmWorker(source);
    workers.push(worker);
    return worker;
  });
  return { runner, workers };
}

/**
 * Wraps code as the single source file of a request.
 *
 * @param content - TypeScript source.
 * @returns Request files.
 */
const files = (content: string) => [{ name: 'main.ts', content }];

describe('transpileTypeScript', () => {
  it('strips types', () => {
    const result = transpileTypeScript('const n: number = 1;\ninterface A { a: string }\n');

    expect(result.ok && result.value).toContain('const n = 1;');
    expect(result.ok && result.value).not.toContain('interface');
  });

  it('reports syntax errors with the line', () => {
    const result = transpileTypeScript('const = 3;');

    expect(result.ok).toBe(false);
    expect(!result.ok && result.error).toMatch(/1:/);
  });
});

describe('BrowserTypeScriptRunner', () => {
  it('captures console output and exits cleanly', async () => {
    const { runner, workers } = setup();
    const result = await runner.execute({
      files: files(
        'const total: number = [1, 2].reduce((a, b) => a + b, 0);\nconsole.log(total);\nconsole.log({ a: 1 }, [2]);',
      ),
    });

    expect(result).toMatchObject({
      ok: true,
      value: { stdout: '3\n{"a":1} [2]\n', stderr: '', exitCode: 0 },
    });
    expect(workers[0]?.terminated).toBe(true);
  });

  it('routes console.error to stderr', async () => {
    const { runner } = setup();
    const result = await runner.execute({ files: files('console.error("ojo");') });

    expect(result).toMatchObject({ ok: true, value: { stderr: 'ojo\n', exitCode: 0 } });
  });

  it('turns uncaught errors into stderr and exit code 1', async () => {
    const { runner } = setup();
    const result = await runner.execute({
      files: files('console.log("antes");\nthrow new Error("fallo");'),
    });

    expect(result).toMatchObject({ ok: true, value: { stdout: 'antes\n', exitCode: 1 } });
    expect(result.ok && result.value.stderr).toContain('Error: fallo');
  });

  it('supports top-level await', async () => {
    const { runner } = setup();
    const result = await runner.execute({
      files: files('await Promise.resolve();\nconsole.log("listo");'),
    });

    expect(result.ok && result.value.stdout).toBe('listo\n');
  });

  it('reports syntax errors as a failed program without starting a worker', async () => {
    const { runner, workers } = setup();
    const result = await runner.execute({ files: files('let = ;') });

    expect(result).toMatchObject({ ok: true, value: { exitCode: 1 } });
    expect(workers).toHaveLength(0);
  });

  it('terminates the worker when the run is cancelled', async () => {
    const { runner, workers } = setup();
    const controller = new AbortController();
    const pending = runner.execute({
      files: files('await new Promise(() => {});'),
      signal: controller.signal,
    });
    controller.abort();

    expect(await pending).toEqual({ ok: false, error: { kind: 'cancelled' } });
    expect(workers[0]?.terminated).toBe(true);
  });
});
