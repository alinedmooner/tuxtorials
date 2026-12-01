'use client';
/**
 * Button that switches between the light and dark themes.
 *
 * @packageDocumentation
 */
import { IconButton } from '@tuxtorials/ui';
import { useSyncExternalStore } from 'react';

import { applyTheme, currentTheme, type Theme } from '@/lib/theme';

/**
 * Subscribes to changes of the `data-theme` attribute.
 *
 * @param onChange - Called when the attribute changes.
 * @returns Unsubscribe function.
 */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

/**
 * Snapshot used while rendering on the server, where the theme is unknown.
 *
 * @returns Always `light`; the client corrects it right after hydration.
 */
function serverSnapshot(): Theme {
  return 'light';
}

/**
 * Theme switch. Its accessible name describes the action it performs.
 *
 * @returns An icon button.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, currentTheme, serverSnapshot);
  const next: Theme = theme === 'dark' ? 'light' : 'dark';

  return (
    <IconButton
      icon={theme === 'dark' ? 'sun' : 'moon'}
      label={next === 'dark' ? 'Activar tema oscuro' : 'Activar tema claro'}
      onClick={() => applyTheme(next)}
    />
  );
}
