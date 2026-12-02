/**
 * Sandbox runners for the languages that cannot run in the browser: Java,
 * Rust, Go and Linux shell. One Template Method runs them all: validate the
 * files, copy them to the container's scratch space, run the language's
 * command, translate the result. Each subclass only says which image and
 * which command.
 *
 * @packageDocumentation
 */
import type { Runtime } from '@tuxtorials/content';
import { err, ok, type Result } from '@tuxtorials/result';

import type { ExecuteRequest, ExecutionOutput, Runner, RunError } from '../types.ts';
import type { ContainerEngine, ContainerLimits } from './engine.ts';

/**
 * Limits applied to every learner container. 512 MiB is what a cold Go build
 * (compiling the runtime with an empty cache) needs; 256 MiB gets it killed.
 */
export const SANDBOX_LIMITS: ContainerLimits = {
  network: false,
  readOnlyRoot: true,
  memoryMb: 512,
  cpus: 1,
  pids: 128,
  tmpfsMb: 128,
};

/** Default limit when the request has none. */
const DEFAULT_TIMEOUT_MS = 20_000;
/** File names allowed inside the workspace (no paths, no dot-dot). */
const SAFE_NAME = /^(?!\.\.?$)[A-Za-z0-9_][A-Za-z0-9_.-]*$/;
/** Copies the read-only sources to the writable scratch space and runs `$0`. */
const PREPARE = 'mkdir -p /tmp/w && cp -r /workspace/. /tmp/w && cd /tmp/w && eval "$0"';

/** Runs one language in a container (Template Method). */
abstract class DockerSandboxRunner implements Runner {
  abstract readonly runtime: Runtime;
  /** Image with the toolchain. */
  protected abstract readonly image: string;
  readonly #engine: ContainerEngine;

  /**
   * Creates the runner.
   *
   * @param engine - Container engine.
   */
  constructor(engine: ContainerEngine) {
    this.#engine = engine;
  }

  /**
   * Shell command that compiles (if needed) and runs the entry file.
   *
   * @param entry - Entry file name.
   * @returns The command.
   */
  protected abstract command(entry: string): string;

  /**
   * Environment of the container.
   *
   * @returns Variables.
   */
  protected env(): Record<string, string> {
    return { HOME: '/tmp' };
  }

  /**
   * Runs the program.
   *
   * @param request - Files, stdin, limit and signal.
   * @returns The output, a timeout, or an invalid request.
   */
  async execute(request: ExecuteRequest): Promise<Result<ExecutionOutput, RunError>> {
    const invalid = request.files.find((file) => !SAFE_NAME.test(file.name));
    if (invalid) return err({ kind: 'internal', message: `Invalid file name "${invalid.name}".` });
    const entry = request.files[0];
    if (!entry) return err({ kind: 'internal', message: 'No source file.' });

    const timeoutMs = request.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const started = Date.now();
    const result = await this.#engine.run(
      {
        image: this.image,
        files: request.files,
        command: ['sh', '-c', PREPARE, this.command(entry.name)],
        env: this.env(),
        stdin: request.stdin,
        timeoutMs,
        limits: SANDBOX_LIMITS,
      },
      request.signal,
    );
    if (result.timedOut) return err({ kind: 'timeout', limitMs: timeoutMs });
    if (request.signal?.aborted) return err({ kind: 'cancelled' });
    return ok({
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: result.exitCode,
      durationMs: Date.now() - started,
    });
  }
}

/** Java 25: the source launcher compiles and runs in one step. */
class JavaSandboxRunner extends DockerSandboxRunner {
  readonly runtime = 'sandbox-java' as const;
  protected readonly image = 'eclipse-temurin:25-jdk-alpine';

  /**
   * Runs `java <File>.java`.
   *
   * @param entry - Entry file.
   * @returns The command.
   */
  protected command(entry: string): string {
    return `java ${entry}`;
  }
}

/** Rust (edition 2024): compile with rustc, then run the binary. */
class RustSandboxRunner extends DockerSandboxRunner {
  readonly runtime = 'sandbox-rust' as const;
  protected readonly image = 'rust:1-slim';

  /**
   * Compiles and runs.
   *
   * @param entry - Entry file.
   * @returns The command.
   */
  protected command(entry: string): string {
    return `rustc --edition 2024 -O -o /tmp/main ${entry} && /tmp/main`;
  }
}

/** Go: `go run`, with the caches in the scratch space and no toolchain downloads. */
class GoSandboxRunner extends DockerSandboxRunner {
  readonly runtime = 'sandbox-go' as const;
  protected readonly image = 'golang:1.27-alpine';

  /**
   * Runs `go run`.
   *
   * @param entry - Entry file.
   * @returns The command.
   */
  protected command(entry: string): string {
    return `go run ${entry}`;
  }

  /**
   * Go needs writable caches and must not fetch toolchains (no network anyway).
   *
   * @returns Variables.
   */
  protected override env(): Record<string, string> {
    return {
      HOME: '/tmp',
      GOCACHE: '/tmp/gocache',
      GOPATH: '/tmp/go',
      GOTOOLCHAIN: 'local',
      GOFLAGS: '-buildvcs=false',
      CGO_ENABLED: '0',
    };
  }
}

/** Linux shell: Bash on Debian. */
class LinuxSandboxRunner extends DockerSandboxRunner {
  readonly runtime = 'linux' as const;
  protected readonly image = 'debian:13-slim';

  /**
   * Runs the script with Bash.
   *
   * @param entry - Entry file.
   * @returns The command.
   */
  protected command(entry: string): string {
    return `bash ${entry}`;
  }
}

/**
 * Creates the sandbox runners.
 *
 * @param engine - Container engine (Docker locally, a cloud sandbox later).
 * @returns Java, Rust, Go and Linux runners.
 */
export function createSandboxRunners(engine: ContainerEngine): Runner[] {
  return [
    new JavaSandboxRunner(engine),
    new RustSandboxRunner(engine),
    new GoSandboxRunner(engine),
    new LinuxSandboxRunner(engine),
  ];
}
