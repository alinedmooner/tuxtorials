/**
 * Class name helper shared by every component.
 *
 * @packageDocumentation
 */

/** A value that may contribute a class name. Falsy values are skipped. */
export type ClassValue = string | false | null | undefined;

/**
 * Joins the truthy class names with a single space.
 *
 * @param values - Class names or falsy placeholders for conditional classes.
 * @returns The space-separated class list.
 *
 * @example
 * ```ts
 * cx('al-btn', isLarge && 'al-btn--lg'); // "al-btn al-btn--lg" or "al-btn"
 * ```
 */
export function cx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ');
}
