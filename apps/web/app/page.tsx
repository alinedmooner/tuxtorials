/**
 * Home page: says what tuxtorials is and leads to the catalogue.
 *
 * @packageDocumentation
 */
import { Card, SectionHeader } from '@tuxtorials/ui';
import Link from 'next/link';

import { TRACKS } from '@/lib/tracks';

import styles from './page.module.css';

/**
 * Home page.
 *
 * @returns The page content.
 */
export default function HomePage() {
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
            {TRACKS.map((track) => (
              <li key={track.slug}>
                <Card eyebrow="Fundamentos" title={track.title} description={track.description} />
              </li>
            ))}
          </ul>
        </SectionHeader>
      </div>
    </>
  );
}
