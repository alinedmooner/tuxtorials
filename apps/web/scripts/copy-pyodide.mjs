/**
 * Copies the Pyodide runtime from node_modules into `public/pyodide`, so it
 * is served from our own origin (the CSP allows no third-party scripts).
 * Runs before `dev` and `build`; the copy is not committed.
 *
 * @packageDocumentation
 */
import { cp, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Files Pyodide needs at runtime. */
const FILES = [
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
];

const require = createRequire(import.meta.url);
const source = dirname(require.resolve('pyodide/package.json'));
const target = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'pyodide');

await mkdir(target, { recursive: true });
await Promise.all(FILES.map((file) => cp(join(source, file), join(target, file))));
console.info(`Pyodide copied to ${target}`);
