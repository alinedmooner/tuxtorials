/**
 * Runs the Next.js CLI with the monorepo's root `.env` loaded first, so the
 * app, its build workers and the scripts share one environment file. CI sets
 * real environment variables instead and has no `.env`.
 *
 * Usage: `node scripts/next.mjs <dev|build|start> [...args]`.
 *
 * @packageDocumentation
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const rootEnv = fileURLToPath(new URL('../../../.env', import.meta.url));
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

// The Next CLI reads its command from process.argv, which is untouched.
await import('next/dist/bin/next');
