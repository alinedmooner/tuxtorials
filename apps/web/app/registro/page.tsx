/**
 * Sign-up page.
 *
 * @packageDocumentation
 */
import { env } from '@tuxtorials/env';
import { Card } from '@tuxtorials/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { ConnectedSignUp, GitHubSignIn } from '@/components/auth/auth-forms';

import styles from '../auth-page.module.css';

/** Page metadata. */
export const metadata: Metadata = { title: 'Crear cuenta', robots: { index: false } };

/**
 * Sign-up page.
 *
 * @returns The page content.
 */
export default function SignUpPage() {
  return (
    <div className={`al-container ${styles.page}`}>
      <Card padding="lg" className={styles.card}>
        <h1>Crear cuenta</h1>
        <p className={styles.alt}>Guarda tu progreso y retoma cada curso donde lo dejaste.</p>
        <Suspense>
          <ConnectedSignUp />
          {env.githubOAuth ? <GitHubSignIn /> : null}
        </Suspense>
        <p className={styles.alt}>
          ¿Ya tienes cuenta? <Link href="/entrar">Entra</Link>.
        </p>
      </Card>
    </div>
  );
}
