/**
 * Catalogue: every track with its courses.
 *
 * @packageDocumentation
 */
import { Card, SectionHeader } from '@tuxtorials/ui';
import type { Metadata } from 'next';
import Link from 'next/link';

import { getCatalog } from '@/lib/content/catalog';
import { courseHref, LEVEL_LABELS } from '@/lib/content/format';

import styles from './cursos.module.css';

export const ensureStatic = 'navigation';

/** Page metadata. */
export const metadata: Metadata = {
  title: 'Cursos',
  description: 'Seis temarios de programación con ejercicios que se ejecutan en la lección.',
};

/**
 * Catalogue page.
 *
 * @returns The page content.
 */
export default function CatalogPage() {
  const { tracks } = getCatalog();
  return (
    <div className="al-container">
      <header className={styles.intro}>
        <h1>Cursos</h1>
        <p className={styles.lead}>
          Elige un temario. Cada curso empieza desde cero y avanza con ejercicios.
        </p>
      </header>
      {tracks.map((track, index) => (
        <SectionHeader
          key={track.slug}
          id={track.slug}
          index={String(index + 1).padStart(2, '0')}
          label={track.title}
          title={track.title}
          description={track.description}
        >
          <ul className={styles.grid}>
            {track.courses
              .filter((course) => course.status === 'published')
              .map((course) => {
                const lessons = course.modules.reduce(
                  (total, module) => total + module.lessons.length,
                  0,
                );
                return (
                  <li key={course.key}>
                    <Link href={courseHref(course.key)} className={styles.cardLink}>
                      <Card
                        interactive
                        arrow
                        eyebrow={`${LEVEL_LABELS[course.level]} · ${course.languageVersion}`}
                        title={course.title}
                        description={course.description}
                        meta={`${lessons} lecciones`}
                      />
                    </Link>
                  </li>
                );
              })}
          </ul>
        </SectionHeader>
      ))}
    </div>
  );
}
