/**
 * Course outline: the modules and lessons of a course, used as the sidebar of
 * the lesson page and as the syllabus of the course page.
 *
 * @packageDocumentation
 */
import type { LessonType } from '@tuxtorials/content';
import { Icon } from '@tuxtorials/ui';
import Link from 'next/link';

import { lessonHref } from '@/lib/content/format';

import styles from './course-outline.module.css';

/** The course fields the outline needs. */
export interface OutlineCourse {
  /** Course key. */
  key: string;
  /** Course title, used in the navigation's name. */
  title: string;
  /** Modules in order. */
  modules: {
    key: string;
    title: string;
    lessons: { key: string; title: string; type: LessonType }[];
  }[];
}

/** Props of {@link CourseOutline}. */
export interface CourseOutlineProps {
  /** Course to outline. */
  course: OutlineCourse;
  /** Key of the lesson being read, if any. */
  currentKey?: string;
}

/**
 * Navigable syllabus of a course.
 *
 * @param props - See {@link CourseOutlineProps}.
 * @returns A labelled `<nav>`.
 */
export function CourseOutline({ course, currentKey }: CourseOutlineProps) {
  return (
    <nav aria-label={`Temario de ${course.title}`} className={styles.outline}>
      <ol className={styles.modules}>
        {course.modules.map((module, index) => (
          <li key={module.key}>
            <p className={styles.module}>
              <span className="al-mono">{String(index + 1).padStart(2, '0')}</span> {module.title}
            </p>
            <ol className={styles.lessons}>
              {module.lessons.map((lesson) => {
                const current = lesson.key === currentKey;
                return (
                  <li key={lesson.key}>
                    <Link
                      href={lessonHref(lesson.key)}
                      className={styles.lesson}
                      aria-current={current ? 'page' : undefined}
                    >
                      <span>{lesson.title}</span>
                      {lesson.type === 'ejercicio' ? (
                        <Icon name="square-terminal" size={16} title="Ejercicio" />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </nav>
  );
}
