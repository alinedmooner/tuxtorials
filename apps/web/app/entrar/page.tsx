/**
 * Sign-in page.
 *
 * @packageDocumentation
 */
import { env } from '@tuxtorials/env';
import { Card } from '@tuxtorials/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { ConnectedSignIn, GitHubSignIn } from '@/components/auth/auth-forms';

import styles from '../auth-page.module.css';

/** Page metadata. */
export const metadata: Metadata = { title: 'Entrar', robots: { index: false } };

/**
 * Sign-in page.
 *
 * @returns The page content.
 */
export default function SignInPage() {
  return (
    <div className={`al-container ${styles.page}`}>
      <Card padding="lg" className={styles.card}>
        <h1>Entrar</h1>
        <Suspense>
          <ConnectedSignIn />
          {env.githubOAuth ? <GitHubSignIn /> : null}
        </Suspense>
        <p className={styles.alt}>
          ¿No tienes cuenta? <Link href="/registro">Crea una</Link>.
        </p>
      </Card>
    </div>
  );
}
