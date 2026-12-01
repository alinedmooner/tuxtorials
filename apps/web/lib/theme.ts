/**
 * Light/dark theme preference.
 *
 * The theme is a `data-theme` attribute on `<html>` (the design system scopes
 * its dark tokens to `[data-theme="dark"]`). The choice is stored in
 * `localStorage`; without one, the OS preference decides. A tiny inline script
 * ({@link themeInitScript}) applies it before the first paint so the page
 * never flashes the wrong theme.
 *
 * @packageDocumentation
 */

/** A supported theme. */
export type Theme = 'light' | 'dark';

/** `localStorage` key of the stored preference. */
export const THEME_STORAGE_KEY = 'tuxtorials-theme';

/**
 * Reads the stored preference, ignoring invalid values.
 *
 * @returns The stored theme, or `null` when none (or an invalid one) is stored.
 */
export function readStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    // Storage can be unavailable (privacy modes); fall back to the OS.
    return null;
  }
}

/**
 * Applies a theme to the document and stores it.
 *
 * @param theme - Theme to apply.
 */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset['theme'] = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The theme still applies for this page view.
  }
}

/**
 * Reads the theme currently applied to the document.
 *
 * @returns The current theme; light when none is set.
 */
export function currentTheme(): Theme {
  return document.documentElement.dataset['theme'] === 'dark' ? 'dark' : 'light';
}

/**
 * Inline script run in `<head>` before paint. Kept dependency-free and small
 * because it is serialised into every HTML response.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})();`;
