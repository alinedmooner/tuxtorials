'use client';
/**
 * Header user menu. It reads the session on the client, so every page stays
 * static and the header personalises itself after hydration.
 *
 * @packageDocumentation
 */
import { authClient } from '@tuxtorials/auth/client';
import { canViewAdminPanel } from '@tuxtorials/auth/policies';
import { Button } from '@tuxtorials/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import styles from './user-menu.module.css';

/** Props of {@link UserMenuView}. */
export interface UserMenuViewProps {
  /** Signed-in user, or `null`. */
  user: { name: string; role?: string | null | undefined } | null;
  /** Whether the session is still loading. */
  pending: boolean;
  /** Signs out. */
  onSignOut: () => void;
}

/**
 * Presentation of the menu.
 *
 * @param props - See {@link UserMenuViewProps}.
 * @returns Links for the current visitor.
 */
export function UserMenuView({ user, pending, onSignOut }: UserMenuViewProps) {
  if (pending) return <span className={styles.placeholder} />;
  if (!user) {
    return (
      <Link href="/entrar" className="al-btn al-btn--secondary al-btn--sm">
        <span className="al-btn__label">Entrar</span>
      </Link>
    );
  }
  return (
    <div className={styles.menu}>
      <span className={styles.name} title={user.name}>
        {user.name}
      </span>
      <Link href="/panel" className="al-navlink">
        Mi panel
      </Link>
      {canViewAdminPanel(user) ? (
        <Link href="/admin" className="al-navlink">
          Administración
        </Link>
      ) : null}
      <Button variant="ghost" size="sm" onClick={onSignOut}>
        Salir
      </Button>
    </div>
  );
}

/**
 * User menu bound to the auth client.
 *
 * @returns The menu.
 */
export function UserMenu() {
  const { data, isPending } = authClient.useSession();
  const router = useRouter();
  return (
    <UserMenuView
      user={data?.user ?? null}
      pending={isPending}
      onSignOut={async () => {
        await authClient.signOut();
        router.push('/');
        router.refresh();
      }}
    />
  );
}
