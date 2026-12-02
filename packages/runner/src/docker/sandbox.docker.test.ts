/**
 * Integration test with real Docker: runs the solutions of the seed
 * exercises for Java, Rust, Go and Linux and compares their output with the
 * lesson tests. Skipped when Docker is not available.
 *
 * @packageDocumentation
 */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { buildCatalog } from '@tuxtorials/content';
import { readContentEntries } from '@tuxtorials/content/fs';
import { describe, expect, it } from 'vitest';

import { runExercise } from '../grading.ts';
import { DockerCliEngine } from './engine.ts';
import { createSandboxRunners } from './sandbox.ts';

/**
 * Whether the Docker daemon answers.
 *
 * @returns True when `docker info` succeeds.
 */
function dockerAvailable(): boolean {
  try {
    execFileSync('docker', ['info'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

const runners = new Map(
  createSandboxRunners(new DockerCliEngine()).map((runner) => [runner.runtime, runner]),
);
const content = await readContentEntries(
  fileURLToPath(new URL('../../../../content/es', import.meta.url)),
);
const catalog = buildCatalog(content);
const lessons = catalog.ok
  ? [...catalog.value.lessons.values()].filter(
      (lesson) => lesson.runtime && runners.has(lesson.runtime) && lesson.exercise?.solution,
    )
  : [];

describe.runIf(dockerAvailable())('sandbox with real Docker', () => {
  it.each(lessons.map((lesson) => [lesson.key, lesson] as const))(
    'the solution of %s passes its tests',
    async (_key, lesson) => {
      const runner = runners.get(lesson.runtime!)!;
      const result = await runExercise(runner, {
        files: [{ name: lesson.exercise!.filename ?? 'main', content: lesson.exercise!.solution! }],
        tests: lesson.exercise!.tests,
        timeoutMs: 60_000,
      });

      if (!result.ok) throw new Error(JSON.stringify(result.error));
      const failing = result.value.tests.filter((test) => !test.passed);
      expect({ failing, stderr: failing.length > 0 ? result.value.stderr : '' }).toEqual({
        failing: [],
        stderr: '',
      });
    },
    120_000,
  );

  it('has no network', async () => {
    const result = await runners.get('linux')!.execute({
      files: [{ name: 'script.sh', content: 'getent hosts example.com || echo sin-red' }],
      timeoutMs: 30_000,
    });

    expect(result.ok && result.value.stdout.trim()).toBe('sin-red');
  }, 60_000);

  it('cannot write outside its scratch space', async () => {
    const result = await runners.get('linux')!.execute({
      files: [{ name: 'script.sh', content: 'touch /etc/x 2>/dev/null || echo protegido; id -u' }],
      timeoutMs: 30_000,
    });

    expect(result.ok && result.value.stdout).toBe('protegido\n65534\n');
  }, 60_000);

  it('kills endless programs at the limit', async () => {
    const result = await runners.get('linux')!.execute({
      files: [{ name: 'script.sh', content: 'while true; do :; done' }],
      timeoutMs: 3000,
    });

    expect(result).toEqual({ ok: false, error: { kind: 'timeout', limitMs: 3000 } });
  }, 60_000);

  it('contains a fork bomb and keeps serving the next run', async () => {
    const linux = runners.get('linux')!;
    const bomb = await linux.execute({
      files: [{ name: 'script.sh', content: 'bomba() { bomba | bomba & }; bomba' }],
      timeoutMs: 5000,
    });
    const after = await linux.execute({
      files: [{ name: 'script.sh', content: 'echo vivo' }],
      timeoutMs: 20_000,
    });

    expect(bomb.ok || bomb.error.kind === 'timeout').toBe(true);
    expect(after.ok && after.value.stdout).toBe('vivo\n');
  }, 60_000);
});
