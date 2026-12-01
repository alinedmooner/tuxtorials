/**
 * `Result`: a discriminated union for operations with expected failures
 * (invalid content, compile errors, timeouts, quotas). Exceptions stay for
 * programming errors; anything a caller is expected to handle is a `Result`.
 *
 * @packageDocumentation
 */

/** A successful outcome. */
export interface Ok<T> {
  /** Discriminant. */
  readonly ok: true;
  /** The value. */
  readonly value: T;
}

/** A failed outcome. */
export interface Err<E> {
  /** Discriminant. */
  readonly ok: false;
  /** The error. */
  readonly error: E;
}

/** Either a value or an error. */
export type Result<T, E> = Ok<T> | Err<E>;

/**
 * Wraps a value as a success.
 *
 * @param value - The value.
 * @returns A successful result.
 */
export function ok<T>(value: T): Ok<T> {
  return { ok: true, value };
}

/**
 * Wraps an error as a failure.
 *
 * @param error - The error.
 * @returns A failed result.
 */
export function err<E>(error: E): Err<E> {
  return { ok: false, error };
}

/**
 * Narrows a result to a success.
 *
 * @param result - Result to test.
 * @returns Whether the result is a success.
 */
export function isOk<T, E>(result: Result<T, E>): result is Ok<T> {
  return result.ok;
}

/**
 * Narrows a result to a failure.
 *
 * @param result - Result to test.
 * @returns Whether the result is a failure.
 */
export function isErr<T, E>(result: Result<T, E>): result is Err<E> {
  return !result.ok;
}

/**
 * Transforms the value of a success; failures pass through.
 *
 * @param result - Result to transform.
 * @param fn - Transformation of the value.
 * @returns The transformed result.
 */
export function map<T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E> {
  return result.ok ? ok(fn(result.value)) : result;
}

/**
 * Returns the value of a success.
 *
 * @param result - Result to unwrap.
 * @returns The value.
 * @throws The error (wrapped in an `Error` when it is not one) on failure.
 */
export function unwrap<T, E>(result: Result<T, E>): T {
  if (result.ok) return result.value;
  throw result.error instanceof Error ? result.error : new Error(String(result.error));
}
