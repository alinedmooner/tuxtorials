/**
 * Course page: summary, prerequisites and syllabus.
 *
 * @packageDocumentation
 */
import { courseLessons } from '@tuxtorials/content';
import { publicEnv } from '@tuxtorials/env/public';
import { Card } from '@tuxtorials/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Breadcrumbs } from '@/components/course/breadcrumbs';
import { JsonLd } from '@/components/json-ld';
import { CourseOutline } from '@/components/course/course-outline';
import { EnrollButton } from '@/components/learning/enroll-button';
import { getCatalog } from '@/lib/content/catalog';
import { courseHref, lessonHref, LEVEL_LABELS, trackHref } from '@/lib/content/format';
import { courseJsonLd } from '@/lib/seo/json-ld';

import styles from '../../cursos.module.css';

export const ensureStatic = 'navigation';

/** Route parameters. */
type Params = Promise<{ track: string; course: string }>;

/**
 * Prerenders every course.
 *
 * @returns One parameter set per course.
 */
export function generateStaticParams() {
  return [...getCatalog().courses.values()].map((course) => ({
    track: course.trackSlug,
    course: course.slug,
  }));
}

/**
 * Course metadata.
 *
 * @param props - Route props.
 * @param props.params - Route parameters.
 * @returns Title and description.
 */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { track, course } = await params;
  const found = getCatalog().courses.get(`${track}/${course}`);
  return found ? { title: found.title, description: found.description } : {};
}

/**
 * Course page.
 *
 * @param props - Route props.
 * @param props.params - Route parameters.
 * @returns The page content.
 */
export default async function CoursePage({ params }: { params: Params }) {
  const { track: trackSlug, course: courseSlug } = await params;
  const catalog = getCatalog();
  const course = catalog.courses.get(`${trackSlug}/${courseSlug}`);
  const track = catalog.tracks.find((item) => item.slug === trackSlug);
  if (!course || !track) notFound();

  const lessons = courseLessons(catalog, course.key);
  const minutes = lessons.reduce((total, lesson) => total + lesson.duration, 0);
  const first = lessons[0];

  return (
    <div className="al-container">
      <JsonLd data={courseJsonLd(course, publicEnv.NEXT_PUBLIC_APP_URL)} />
      <header className={styles.intro}>
        <Breadcrumbs
          items={[
            { label: 'Cursos', href: '/cursos' },
            { label: track.title, href: trackHref(track.slug) },
            { label: course.title },
          ]}
        />
        <h1>{course.title}</h1>
        <p className={styles.lead}>{course.description}</p>
        <p className={styles.meta}>
          {LEVEL_LABELS[course.level]} · {course.languageVersion} · {lessons.length} lecciones ·{' '}
          {minutes} min
        </p>
        <div className="al-cluster">
          {first ? (
            <Link href={lessonHref(first.key)} className="al-btn al-btn--primary al-btn--lg">
              <span className="al-btn__label">Empezar el curso</span>
            </Link>
          ) : null}
          <EnrollButton courseKey={course.key} courseHref={courseHref(course.key)} />
        </div>
      </header>
      {course.prerequisites.length > 0 ? (
        <Card padding="sm" className={styles.prerequisites} title="Antes de empezar">
          <p>
            Este curso da por sabido:{' '}
            {course.prerequisites.map((key, index) => (
              <span key={key}>
                {index > 0 ? ', ' : ''}
                <Link href={courseHref(key)}>{catalog.courses.get(key)?.title ?? key}</Link>
              </span>
            ))}
            .
          </p>
        </Card>
      ) : null}
      <section aria-labelledby="temario" className={styles.intro}>
        <h2 id="temario">Temario</h2>
        <CourseOutline course={course} />
      </section>
    </div>
  );
}
