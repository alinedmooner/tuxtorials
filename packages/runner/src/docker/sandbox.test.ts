/**
 * Specification of the Docker sandbox runners, with a fake container engine.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import type { ContainerEngine, ContainerRun } from './engine.ts';
import { createSandboxRunners, SANDBOX_LIMITS } from './sandbox.ts';

/**
 * A single empty source file.
 *
 * @param name - File name.
 * @returns Request files.
 */
const files = (name: string) => [{ name, content: '' }];

/**
 * Engine double that records the run and answers with a fixed result.
 *
 * @param result - What the "container" produced.
 * @returns The engine and the recorded runs.
 */
function fakeEngine(result: Partial<Awaited<ReturnType<ContainerEngine['run']>>> = {}) {
  const runs: ContainerRun[] = [];
  const engine: ContainerEngine = {
    run: async (run) => {
      runs.push(run);
      return { stdout: 'ok\n', stderr: '', exitCode: 0, timedOut: false, ...result };
    },
  };
  return { engine, runs };
}

describe('sandbox runners', () => {
  it('provides Java, Rust, Go and Linux', () => {
    const runners = createSandboxRunners(fakeEngine().engine);

    expect(runners.map((runner) => runner.runtime)).toEqual([
      'sandbox-java',
      'sandbox-rust',
      'sandbox-go',
      'linux',
    ]);
  });

  it('runs every container locked down', async () => {
    const { engine, runs } = fakeEngine();
    const [java] = createSandboxRunners(engine);
    await java!.execute({
      files: [{ name: 'Main.java', content: 'void main() {}' }],
      stdin: 'x',
      timeoutMs: 5000,
    });

    expect(runs[0]).toMatchObject({
      image: 'eclipse-temurin:25-jdk-alpine',
      files: [{ name: 'Main.java', content: 'void main() {}' }],
      stdin: 'x',
      timeoutMs: 5000,
      limits: SANDBOX_LIMITS,
    });
    expect(SANDBOX_LIMITS).toMatchObject({
      network: false,
      readOnlyRoot: true,
      memoryMb: 512,
      pids: 128,
    });
  });

  it('compiles and runs each language with its own command', async () => {
    const { engine, runs } = fakeEngine();
    const [java, rust, go, linux] = createSandboxRunners(engine);
    await java!.execute({ files: files('Main.java') });
    await rust!.execute({ files: files('main.rs') });
    await go!.execute({ files: files('main.go') });
    await linux!.execute({ files: files('script.sh') });

    expect(runs.map((run) => run.command.at(-1))).toEqual([
      'java Main.java',
      'rustc --edition 2024 -O -o /tmp/main main.rs && /tmp/main',
      'go run main.go',
      'bash script.sh',
    ]);
  });

  it('rejects file names that could escape the workspace', async () => {
    const { engine, runs } = fakeEngine();
    const [java] = createSandboxRunners(engine);
    const result = await java!.execute({ files: [{ name: '../etc/passwd', content: '' }] });

    expect(result).toEqual({
      ok: false,
      error: { kind: 'internal', message: 'Invalid file name "../etc/passwd".' },
    });
    expect(runs).toHaveLength(0);
  });

  it('reports a timeout when the engine killed the container', async () => {
    const [go] = createSandboxRunners(fakeEngine({ timedOut: true }).engine).slice(2);

    expect(
      await go!.execute({ files: [{ name: 'main.go', content: '' }], timeoutMs: 100 }),
    ).toEqual({
      ok: false,
      error: { kind: 'timeout', limitMs: 100 },
    });
  });

  it('returns compiler errors as a failed program, not as an execution error', async () => {
    const [rust] = createSandboxRunners(
      fakeEngine({ stdout: '', stderr: 'error[E0382]', exitCode: 1 }).engine,
    ).slice(1);

    expect(await rust!.execute({ files: [{ name: 'main.rs', content: '' }] })).toMatchObject({
      ok: true,
      value: { stderr: 'error[E0382]', exitCode: 1 },
    });
  });
});
