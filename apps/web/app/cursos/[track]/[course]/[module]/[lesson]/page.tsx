/**
 * Lesson page: the MDX content with the course outline, the table of
 * contents and links to the neighbouring lessons. Prerendered for every
 * lesson; learner-specific state is added on the client.
 *
 * @packageDocumentation
 */
import { lessonNeighbours, publicQuiz } from '@tuxtorials/content';
import { publicEnv } from '@tuxtorials/env/public';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Breadcrumbs, type Crumb } from '@/components/course/breadcrumbs';
import { CourseOutline } from '@/components/course/course-outline';
import { LessonPager } from '@/components/course/lesson-pager';
import { Toc } from '@/components/course/toc';
import { Exercise } from '@/components/exercise/exercise';
import { Quiz } from '@/components/quiz/quiz';
import { LessonCompletion } from '@/components/learning/lesson-completion';
import { JsonLd } from '@/components/json-ld';
import { getCatalog, getLessonDocument } from '@/lib/content/catalog';
import { courseHref, formatLessonMeta, lessonHref, trackHref } from '@/lib/content/format';
import { lessonComponents } from '@/lib/content/mdx-components';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';

import styles from './lesson.module.css';

export const ensureStatic = 'navigation';

/** Route parameters. */
type Params = Promise<{ track: string; course: string; module: string; lesson: string }>;

/**
 * Prerenders every lesson.
 *
 * @returns One parameter set per lesson.
 */
export function generateStaticParams() {
  return [...getCatalog().lessons.values()].map((lesson) => {
    const [track = '', course = '', module = '', slug = ''] = lesson.key.split('/');
    return { track, course, module, lesson: slug };
  });
}

/**
 * Builds the lesson key from the route parameters.
 *
 * @param params - Route parameters.
 * @returns The lesson key.
 */
async function keyOf(params: Params): Promise<string> {
  const { track, course, module, lesson } = await params;
  return [track, course, module, lesson].join('/');
}

/**
 * Lesson metadata.
 *
 * @param props - Route props.
 * @param props.params - Route parameters.
 * @returns Title and description.
 */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const lesson = getCatalog().lessons.get(await keyOf(params));
  return lesson ? { title: lesson.title, description: lesson.description } : {};
}

/**
 * Lesson page.
 *
 * @param props - Route props.
 * @param props.params - Route parameters.
 * @returns The page content.
 */
export default async function LessonPage({ params }: { params: Params }) {
  const catalog = getCatalog();
  const lesson = catalog.lessons.get(await keyOf(params));
  const course = lesson ? catalog.courses.get(lesson.courseKey) : undefined;
  const track = course ? catalog.tracks.find((item) => item.slug === course.trackSlug) : undefined;
  const document = lesson ? getLessonDocument(lesson) : undefined;
  if (!lesson || !course || !track || !document) notFound();

  const { previous, next } = lessonNeighbours(catalog, lesson.key);
  const Body = document.body;
  const crumbs: Crumb[] = [
    { label: 'Cursos', href: '/cursos' },
    { label: track.title, href: trackHref(track.slug) },
    { label: course.title, href: courseHref(course.key) },
    { label: lesson.title },
  ];
  const trail = crumbs.map((crumb) => ({
    label: crumb.label,
    href: crumb.href ?? lessonHref(lesson.key),
  }));

  return (
    <div className={`al-container ${styles.layout}`}>
      <JsonLd data={breadcrumbJsonLd(trail, publicEnv.NEXT_PUBLIC_APP_URL)} />
      <aside className={styles.outline}>
        <details className={styles.outlineToggle} open>
          <summary className="al-eyebrow">Temario</summary>
          <CourseOutline course={course} currentKey={lesson.key} />
        </details>
      </aside>
      <article className={styles.article}>
        <header className={styles.header}>
          <Breadcrumbs items={crumbs} />
          <h1>{lesson.title}</h1>
          <p className={styles.lead}>{lesson.description}</p>
          <p className={styles.meta}>{formatLessonMeta(lesson)}</p>
        </header>
        <div className="lesson-prose">
          <Body components={lessonComponents} />
        </div>
        {lesson.exercise && lesson.runtime ? (
          <Exercise
            lessonKey={lesson.key}
            runtime={lesson.runtime}
            exercise={{
              ...lesson.exercise,
              // Hidden tests are graded on the server; they never reach the browser.
              tests: lesson.exercise.tests.filter((test) => !test.hidden),
            }}
          />
        ) : null}
        {lesson.quiz ? <Quiz lessonKey={lesson.key} quiz={publicQuiz(lesson.quiz)} /> : null}
        <div style={{ marginTop: 'var(--space-8)' }}>
          <LessonCompletion
            lessonKey={lesson.key}
            courseKey={course.key}
            manual={!lesson.exercise && !lesson.quiz}
          />
        </div>
        <LessonPager previous={previous} next={next} />
      </article>
      <aside className={styles.toc}>
        <Toc items={document.toc} />
      </aside>
    </div>
  );
}
