/**
 * Site footer with the legal line.
 *
 * @packageDocumentation
 */
import styles from './site-footer.module.css';

/**
 * Site footer.
 *
 * @returns The `<footer>` landmark.
 */
export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`al-container ${styles.inner}`}>
        <p className="al-muted">tuxtorials · cursos interactivos de programación.</p>
        <p className="al-mono al-muted">© Alined Labs</p>
      </div>
    </footer>
  );
}
