/**
 * Public API of the code execution core.
 *
 * @packageDocumentation
 */
export { MemoryCache, withCache, withTimeout, type OutputCache } from './decorators.ts';
export { evaluateTest, runExercise, type ExerciseRequest, type ExerciseTest } from './grading.ts';
export { RunnerRegistry } from './registry.ts';
export type {
  ExecuteRequest,
  ExecutionOutput,
  ExerciseResult,
  RunError,
  Runner,
  SourceFile,
  TestResult,
} from './types.ts';
export {
  MemoryRateLimiter,
  withRateLimit,
  type RateLimitDecision,
  type RateLimiter,
} from './rate-limit.ts';
export { RemoteRunner } from './remote.ts';
