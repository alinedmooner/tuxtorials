/**
 * Specification of the Docker CLI engine's argument building.
 *
 * @packageDocumentation
 */
import { describe, expect, it } from 'vitest';

import { dockerRunArguments } from './engine.ts';

describe('dockerRunArguments', () => {
  it('locks the container down', () => {
    const args = dockerRunArguments({
      name: 'tux-1',
      image: 'debian:13-slim',
      workspace: '/tmp/ws',
      command: ['sh', '-c', 'bash script.sh'],
      env: { HOME: '/tmp' },
      limits: {
        network: false,
        readOnlyRoot: true,
        memoryMb: 256,
        cpus: 1,
        pids: 128,
        tmpfsMb: 64,
      },
    });

    expect(args).toEqual([
      'run',
      '--rm',
      '--interactive',
      '--name',
      'tux-1',
      '--network',
      'none',
      '--memory',
      '256m',
      '--memory-swap',
      '256m',
      '--cpus',
      '1',
      '--pids-limit',
      '128',
      '--read-only',
      '--tmpfs',
      '/tmp:rw,exec,nosuid,size=64m',
      '--cap-drop',
      'ALL',
      '--security-opt',
      'no-new-privileges',
      '--user',
      '65534:65534',
      '--volume',
      '/tmp/ws:/workspace:ro',
      '--workdir',
      '/workspace',
      '--env',
      'HOME=/tmp',
      'debian:13-slim',
      'sh',
      '-c',
      'bash script.sh',
    ]);
  });
});
