/**
 * Specification of the file system reader, plus an integration check of the
 * repository's own content.
 *
 * @packageDocumentation
 */
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { buildCatalog } from './catalog.ts';
import { readContentEntries, splitFrontmatter } from './fs.ts';

/** Root of the repository's Spanish content. */
const REPO_CONTENT = fileURLToPath(new URL('../../../content/es', import.meta.url));

describe('splitFrontmatter', () => {
  it('parses YAML frontmatter and returns the body', () => {
    const { data, body } = splitFrontmatter('---\ntitle: Hola\nduration: 5\n---\n\n# Cuerpo\n');

    expect(data).toEqual({ title: 'Hola', duration: 5 });
    expect(body.trim()).toBe('# Cuerpo');
  });

  it('returns empty data when there is no frontmatter', () => {
    expect(splitFrontmatter('# Solo cuerpo').data).toEqual({});
  });
});

describe('readContentEntries', () => {
  it('reads meta.json files and mdx lessons with their paths', async () => {
    const root = await mkdtemp(join(tmpdir(), 'tux-content-'));
    await mkdir(join(root, 'go/01-fundamentos/01-intro'), { recursive: true });
    await writeFile(join(root, 'go/meta.json'), JSON.stringify({ kind: 'track', title: 'Go' }));
    await writeFile(
      join(root, 'go/01-fundamentos/01-intro/01-hola.mdx'),
      '---\ntitle: Hola\n---\nTexto',
    );

    const entries = await readContentEntries(root);

    expect(entries).toContainEqual({
      kind: 'meta',
      path: ['go'],
      data: { kind: 'track', title: 'Go' },
    });
    expect(entries).toContainEqual({
      kind: 'lesson',
      path: ['go', '01-fundamentos', '01-intro', '01-hola'],
      data: { title: 'Hola' },
    });
  });
});

describe('repository content (es)', () => {
  it('builds a valid catalogue with at least three lessons in each of the six tracks', async () => {
    const result = buildCatalog(await readContentEntries(REPO_CONTENT));
    if (!result.ok) throw new Error(result.error.map((i) => `${i.path}: ${i.message}`).join('\n'));

    const counts = Object.fromEntries(
      result.value.tracks.map((track) => [
        track.slug,
        track.courses.flatMap((course) => course.modules.flatMap((module) => module.lessons))
          .length,
      ]),
    );
    expect(Object.keys(counts).toSorted()).toEqual([
      'go',
      'java',
      'linux',
      'python',
      'rust',
      'typescript',
    ]);
    for (const count of Object.values(counts)) expect(count).toBeGreaterThanOrEqual(3);
  });

  it('gives every track at least one runnable exercise', async () => {
    const result = buildCatalog(await readContentEntries(REPO_CONTENT));
    if (!result.ok) throw new Error('invalid content');

    const withoutExercises = result.value.tracks
      .filter(
        (track) =>
          !track.courses.some((course) =>
            course.modules.some((module) =>
              module.lessons.some((lesson) => lesson.type === 'ejercicio'),
            ),
          ),
      )
      .map((track) => track.slug);
    expect(withoutExercises).toEqual([]);
  });
});
