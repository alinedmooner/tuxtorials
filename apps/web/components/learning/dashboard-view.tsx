/**
 * Learner dashboard view: enrolled courses with progress.
 *
 * @packageDocumentation
 */
import { Card } from '@tuxtorials/ui';
import Link from 'next/link';

import { courseHref, lessonHref } from '@/lib/content/format';
import type { CourseSummary } from '@/lib/learning/progress';

import styles from './dashboard-view.module.css';
import { ProgressBar } from './progress-bar';

/**
 * Dashboard content.
 *
 * @param props - Component props.
 * @param props.name - Learner's name.
 * @param props.courses - Enrolled courses with progress.
 * @returns The page content.
 */
export function DashboardView({ name, courses }: { name: string; courses: CourseSummary[] }) {
  return (
    <div className="al-container al-stack" style={{ paddingBlock: 'var(--space-16)' }}>
      <h1>Hola, {name}.</h1>
      {courses.length === 0 ? (
        <div className="al-stack">
          <p className="al-muted">Todavía no te has inscrito en ningún curso.</p>
          <p>
            <Link href="/cursos" className="al-btn al-btn--primary">
              <span className="al-btn__label">Ver cursos</span>
            </Link>
          </p>
        </div>
      ) : (
        <section aria-labelledby="mis-cursos" className="al-stack">
          <h2 id="mis-cursos">Mis cursos</h2>
          <ul className={styles.grid}>
            {courses.map((course) => (
              <li key={course.courseKey}>
                <Card
                  title={<Link href={courseHref(course.courseKey)}>{course.title}</Link>}
                  meta={`${course.completed} de ${course.total} lecciones · ${course.percent} %`}
                >
                  <ProgressBar value={course.percent} label={`Progreso en ${course.title}`} />
                  {course.next ? (
                    <Link href={lessonHref(course.next.key)} className={styles.continue}>
                      Continuar: {course.next.title}
                    </Link>
                  ) : (
                    <p className={styles.done}>Curso completado.</p>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
