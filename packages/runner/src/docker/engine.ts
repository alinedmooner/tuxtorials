/**
 * Container engine: runs one program in a throwaway, locked-down container.
 * The Docker CLI implementation is the local stand-in for a cloud sandbox
 * (Vercel Sandbox, E2B); the runners only see {@link ContainerEngine}.
 *
 * @packageDocumentation
 */
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { chmod, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { SourceFile } from '../types.ts';

/** Isolation limits of a container. */
export interface ContainerLimits {
  /** Network access; always false for learner code. */
  network: false;
  /** Mount the image read-only (scratch space is a tmpfs). */
  readOnlyRoot: boolean;
  /** Memory (and swap) ceiling in MiB. */
  memoryMb: number;
  /** CPU share. */
  cpus: number;
  /** Maximum processes (fork bomb guard). */
  pids: number;
  /** Size of the writable `/tmp` in MiB. */
  tmpfsMb: number;
}

/** One program execution. */
export interface ContainerRun {
  /** Image with the toolchain. */
  image: string;
  /** Source files, mounted read-only at `/workspace`. */
  files: SourceFile[];
  /** Command to run. */
  command: string[];
  /** Environment variables. */
  env?: Record<string, string>;
  /** Standard input. */
  stdin?: string | undefined;
  /** Hard limit; the container is killed when it expires. */
  timeoutMs: number;
  /** Isolation limits. */
  limits: ContainerLimits;
}

/** What a container produced. */
export interface ContainerResult {
  /** Standard output (capped). */
  stdout: string;
  /** Standard error (capped). */
  stderr: string;
  /** Exit code. */
  exitCode: number;
  /** Whether the container was killed by the time limit. */
  timedOut: boolean;
}

/** Runs containers. */
export interface ContainerEngine {
  /**
   * Runs a program and waits for it.
   *
   * @param run - What to run and how.
   * @param signal - Aborts the run (kills the container).
   * @returns Its output.
   */
  run(run: ContainerRun, signal?: AbortSignal): Promise<ContainerResult>;
}

/** Output kept per stream; the rest is dropped. */
const MAX_OUTPUT_BYTES = 64 * 1024;
/** Unprivileged user (`nobody`). */
const SANDBOX_USER = '65534:65534';

/**
 * Builds the `docker run` arguments for a locked-down container.
 *
 * @param options - Container name, image, host workspace, command, env and limits.
 * @param options.name - Unique container name (used to kill it).
 * @param options.image - Image.
 * @param options.workspace - Host folder with the sources.
 * @param options.command - Command inside the container.
 * @param options.env - Environment variables.
 * @param options.limits - Isolation limits.
 * @returns CLI arguments.
 */
export function dockerRunArguments(options: {
  name: string;
  image: string;
  workspace: string;
  command: string[];
  env: Record<string, string>;
  limits: ContainerLimits;
}): string[] {
  const { limits } = options;
  return [
    'run',
    '--rm',
    '--interactive',
    '--name',
    options.name,
    '--network',
    'none',
    '--memory',
    `${limits.memoryMb}m`,
    '--memory-swap',
    `${limits.memoryMb}m`,
    '--cpus',
    String(limits.cpus),
    '--pids-limit',
    String(limits.pids),
    ...(limits.readOnlyRoot ? ['--read-only'] : []),
    '--tmpfs',
    `/tmp:rw,exec,nosuid,size=${limits.tmpfsMb}m`,
    '--cap-drop',
    'ALL',
    '--security-opt',
    'no-new-privileges',
    '--user',
    SANDBOX_USER,
    '--volume',
    `${options.workspace}:/workspace:ro`,
    '--workdir',
    '/workspace',
    ...Object.entries(options.env).flatMap(([key, value]) => ['--env', `${key}=${value}`]),
    options.image,
    ...options.command,
  ];
}

/**
 * Appends a chunk to a capped buffer.
 *
 * @param current - Text so far.
 * @param chunk - New data.
 * @returns The new text, cut at the cap.
 */
function append(current: string, chunk: Buffer): string {
  if (current.length >= MAX_OUTPUT_BYTES) return current;
  const next = current + chunk.toString('utf8');
  return next.length > MAX_OUTPUT_BYTES
    ? `${next.slice(0, MAX_OUTPUT_BYTES)}\n[salida truncada]\n`
    : next;
}

/** Runs containers through the local Docker CLI. */
export class DockerCliEngine implements ContainerEngine {
  /**
   * Runs a program in a fresh container.
   *
   * @param run - What to run.
   * @param signal - Aborts the run.
   * @returns Its output.
   */
  async run(run: ContainerRun, signal?: AbortSignal): Promise<ContainerResult> {
    const workspace = await mkdtemp(join(tmpdir(), 'tux-sandbox-'));
    try {
      // The container runs as `nobody`; it must be able to read the sources.
      await chmod(workspace, 0o755);
      await Promise.all(
        run.files.map((file) =>
          writeFile(join(workspace, file.name), file.content, { mode: 0o644 }),
        ),
      );
      return await this.#spawn(run, workspace, signal);
    } finally {
      await rm(workspace, { recursive: true, force: true });
    }
  }

  /**
   * Starts the container and collects its output.
   *
   * @param run - What to run.
   * @param workspace - Host folder with the sources.
   * @param signal - Aborts the run.
   * @returns Its output.
   */
  #spawn(run: ContainerRun, workspace: string, signal?: AbortSignal): Promise<ContainerResult> {
    const name = `tux-${randomUUID()}`;
    const args = dockerRunArguments({
      name,
      image: run.image,
      workspace,
      command: run.command,
      env: run.env ?? {},
      limits: run.limits,
    });

    return new Promise((resolve) => {
      const child = spawn('docker', args, { stdio: ['pipe', 'pipe', 'pipe'] });
      let stdout = '';
      let stderr = '';
      let timedOut = false;

      /** Kills the container (the CLI process alone would leave it running). */
      const kill = () => {
        spawn('docker', ['kill', name], { stdio: 'ignore' });
        child.kill('SIGKILL');
      };
      const timer = setTimeout(() => {
        timedOut = true;
        kill();
      }, run.timeoutMs);
      signal?.addEventListener('abort', kill, { once: true });

      child.stdout.on('data', (chunk: Buffer) => {
        stdout = append(stdout, chunk);
      });
      child.stderr.on('data', (chunk: Buffer) => {
        stderr = append(stderr, chunk);
      });
      child.on('close', (code) => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', kill);
        resolve({ stdout, stderr, exitCode: code ?? 1, timedOut });
      });
      child.stdin.end(run.stdin ?? '');
    });
  }
}
