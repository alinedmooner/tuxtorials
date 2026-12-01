/**
 * Sticky top bar: logo, main navigation and theme switch.
 *
 * @packageDocumentation
 */
import { Logo } from '@tuxtorials/ui';
import Link from 'next/link';

import { UserMenu } from './auth/user-menu';
import { SearchDialog } from './search/search-dialog';
import styles from './site-header.module.css';
import { ThemeToggle } from './theme-toggle';

/** Main navigation entries, in display order. */
const NAV = [{ href: '/cursos', label: 'Cursos' }] as const;

/**
 * Site header.
 *
 * @returns The `<header>` landmark.
 */
export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={`al-container ${styles.inner}`}>
        <Link href="/" className={styles.home}>
          <Logo size={28} />
        </Link>
        <nav aria-label="Principal" className={styles.nav}>
          <ul className={styles.list}>
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="al-navlink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <SearchDialog />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
