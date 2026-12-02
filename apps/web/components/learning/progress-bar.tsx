/**
 * Accessible progress bar on design system tokens.
 *
 * @packageDocumentation
 */
import styles from './progress-bar.module.css';

/**
 * Progress bar.
 *
 * @param props - Component props.
 * @param props.value - Percentage, 0–100.
 * @param props.label - Accessible name.
 * @returns A `role="progressbar"` element.
 */
export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={styles.track}
    >
      <div className={styles.fill} style={{ inlineSize: `${value}%` }} />
    </div>
  );
}
