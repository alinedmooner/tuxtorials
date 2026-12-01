/**
 * Specification of the theme preference helpers and the pre-paint script.
 *
 * @packageDocumentation
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

import { THEME_STORAGE_KEY, applyTheme, readStoredTheme, themeInitScript } from './theme';

/**
 * Stubs `matchMedia` to report a colour scheme preference.
 *
 * @param prefersDark - Whether the OS prefers a dark scheme.
 */
function stubColorScheme(prefersDark: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: prefersDark && query.includes('dark'),
  }));
}

describe('theme', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    vi.unstubAllGlobals();
  });

  it('reads only valid stored preferences', () => {
    expect(readStoredTheme()).toBeNull();
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    expect(readStoredTheme()).toBe('dark');
    localStorage.setItem(THEME_STORAGE_KEY, 'purple');
    expect(readStoredTheme()).toBeNull();
  });

  it('applies and persists a theme', () => {
    applyTheme('dark');

    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('pre-paint script prefers the stored theme', () => {
    stubColorScheme(false);
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    new Function(themeInitScript)();

    expect(document.documentElement.dataset['theme']).toBe('dark');
  });

  it('pre-paint script falls back to the OS preference', () => {
    stubColorScheme(true);
    new Function(themeInitScript)();

    expect(document.documentElement.dataset['theme']).toBe('dark');
  });

  it('pre-paint script defaults to light', () => {
    stubColorScheme(false);
    new Function(themeInitScript)();

    expect(document.documentElement.dataset['theme']).toBe('light');
  });
});
