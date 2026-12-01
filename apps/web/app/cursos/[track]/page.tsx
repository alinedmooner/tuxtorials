/**
 * Track page: the courses of one technology.
 *
 * @packageDocumentation
 */
import { Card } from '@tuxtorials/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Breadcrumbs } from '@/components/course/breadcrumbs';
import { getCatalog } from '@/lib/content/catalog';
import { courseHref, LEVEL_LABELS } from '@/lib/content/format';

import styles from '../cursos.module.css';

export const ensureStatic = 'navigation';

/** Route parameters. */
type Params = Promise<{ track: string }>;

/**
 * Prerenders every track.
 *
 * @returns One parameter set per track.
 */
export function generateStaticParams() {
  return getCatalog().tracks.map((track) => ({ track: track.slug }));
}

/**
 * Track metadata.
 *
 * @param props - Route props.
 * @param props.params - Route parameters.
 * @returns Title and description.
 */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { track: slug } = await params;
  const track = getCatalog().tracks.find((item) => item.slug === slug);
  return track ? { title: track.title, description: track.description } : {};
}

/**
 * Track page.
 *
 * @param props - Route props.
 * @param props.params - Route parameters.
 * @returns The page content.
 */
export default async function TrackPage({ params }: { params: Params }) {
  const { track: slug } = await params;
  const track = getCatalog().tracks.find((item) => item.slug === slug);
  if (!track) notFound();

  return (
    <div className="al-container">
      <header className={styles.intro}>
        <Breadcrumbs items={[{ label: 'Cursos', href: '/cursos' }, { label: track.title }]} />
        <h1>{track.title}</h1>
        <p className={styles.lead}>{track.description}</p>
      </header>
      <ul className={styles.grid}>
        {track.courses.map((course) => (
          <li key={course.key}>
            <Link href={courseHref(course.key)} className={styles.cardLink}>
              <Card
                interactive
                arrow
                eyebrow={`${LEVEL_LABELS[course.level]} · ${course.languageVersion}`}
                title={course.title}
                description={course.description}
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
