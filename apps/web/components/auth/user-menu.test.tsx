/**
 * Specification of the header user menu.
 *
 * @packageDocumentation
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { UserMenuView } from './user-menu';

describe('UserMenuView', () => {
  it('offers to sign in when anonymous', () => {
    render(<UserMenuView user={null} pending={false} onSignOut={() => {}} />);

    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
  });

  it('shows the learner and links the dashboard', async () => {
    const onSignOut = vi.fn<() => void>();
    render(
      <UserMenuView
        user={{ name: 'Ada Lovelace', role: 'student' }}
        pending={false}
        onSignOut={onSignOut}
      />,
    );

    expect(screen.getByRole('link', { name: 'Mi panel' })).toHaveAttribute('href', '/panel');
    expect(screen.queryByRole('link', { name: 'Administración' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Salir' }));
    expect(onSignOut).toHaveBeenCalledOnce();
  });

  it('links the admin panel for instructors', () => {
    render(
      <UserMenuView
        user={{ name: 'Grace', role: 'instructor' }}
        pending={false}
        onSignOut={() => {}}
      />,
    );

    expect(screen.getByRole('link', { name: 'Administración' })).toHaveAttribute('href', '/admin');
  });

  it('renders nothing while the session loads', () => {
    const { container } = render(<UserMenuView user={null} pending onSignOut={() => {}} />);

    expect(container.querySelector('a, button')).toBeNull();
  });
});
