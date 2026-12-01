/**
 * Home page view: says what tuxtorials is and leads to the catalogue.
 * Pure presentation; the page passes the tracks in.
 *
 * @packageDocumentation
 */
import { Card, SectionHeader } from '@tuxtorials/ui';
import Link from 'next/link';

import { trackHref } from '@/lib/content/format';

import styles from './home-view.module.css';

/** The track fields the home page shows. */
export interface HomeTrack {
  /** Track slug. */
  slug: string;
  /** Track name. */
  title: string;
  /** One sentence. */
  description: string;
}

/**
 * Home page content.
 *
 * @param props - Component props.
 * @param props.tracks - Tracks in display order.
 * @returns The page content.
 */
export function HomeView({ tracks }: { tracks: readonly HomeTrack[] }) {
  return (
    <>
      <section className={`al-container ${styles.hero}`}>
        <p className="al-eyebrow">tuxtorials · cursos interactivos</p>
        <h1 className={styles.title}>Aprende programando.</h1>
        <p className={styles.lead}>
          Cada lección trae un editor y un ejercicio que se ejecuta al momento. Seis temarios, de
          los fundamentos a la práctica.
        </p>
        <Link href="/cursos" className="al-btn al-btn--primary al-btn--lg">
          <span className="al-btn__label">Ver cursos</span>
        </Link>
      </section>
      <div className="al-container">
        <SectionHeader index="01" label="Temarios" title="Elige por dónde empezar">
          <ul className={styles.grid}>
            {tracks.map((track) => (
              <li key={track.slug}>
                <Link href={trackHref(track.slug)} className={styles.cardLink}>
                  <Card
                    interactive
                    arrow
                    eyebrow="Fundamentos"
                    title={track.title}
                    description={track.description}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </SectionHeader>
      </div>
    </>
  );
}
