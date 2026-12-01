/**
 * Previous/next links at the end of a lesson.
 *
 * @packageDocumentation
 */
import { Icon } from '@tuxtorials/ui';
import Link from 'next/link';

import { lessonHref } from '@/lib/content/format';

import styles from './lesson-pager.module.css';

/** A neighbouring lesson. */
interface PagerLesson {
  /** Lesson key. */
  key: string;
  /** Lesson title. */
  title: string;
}

/** Props of {@link LessonPager}. */
export interface LessonPagerProps {
  /** Previous lesson, or `null` at the start of the course. */
  previous: PagerLesson | null;
  /** Next lesson, or `null` at the end of the course. */
  next: PagerLesson | null;
}

/**
 * Links to the neighbouring lessons.
 *
 * @param props - See {@link LessonPagerProps}.
 * @returns A labelled `<nav>`.
 */
export function LessonPager({ previous, next }: LessonPagerProps) {
  return (
    <nav aria-label="Lecciones" className={styles.pager}>
      {previous ? (
        <Link
          href={lessonHref(previous.key)}
          className={`al-card al-card--interactive ${styles.link}`}
        >
          <span className="al-eyebrow">
            <Icon name="arrow-left" size={12} /> Anterior
          </span>
          <span className={styles.title}>{previous.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={lessonHref(next.key)}
          className={`al-card al-card--interactive ${styles.link} ${styles.next}`}
        >
          <span className="al-eyebrow">
            Siguiente <Icon name="arrow-right" size={12} />
          </span>
          <span className={styles.title}>{next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}
