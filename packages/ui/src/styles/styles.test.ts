// @vitest-environment node
/**
 * Integrity checks for the design system stylesheets: layer order, token
 * references, theme scoping and self-hosted font files.
 *
 * @packageDocumentation
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse as parseCss, type Root } from 'postcss';
import { describe, expect, it } from 'vitest';

/** Directory that holds every stylesheet of the package. */
const stylesDir = dirname(fileURLToPath(import.meta.url));

/** Layer files in the order the entry point must import them. */
const LAYERS = [
  './fonts.css',
  './tokens/primitives.css',
  './tokens/semantic.css',
  './tokens/components.css',
  './tokens/plain.css',
  './base.css',
  './classes.css',
  './plain-classes.css',
] as const;

/**
 * Parses a stylesheet of the package.
 *
 * @param relativePath - Path relative to the styles directory.
 * @returns The PostCSS AST.
 */
function parse(relativePath: string): Root {
  const path = join(stylesDir, relativePath);
  return parseCss(readFileSync(path, 'utf8'), { from: path });
}

describe('design system stylesheets', () => {
  it('imports every layer from the entry point in cascade order', () => {
    const imports: string[] = [];
    parse('./index.css').walkAtRules('import', (rule) => {
      imports.push(rule.params.replace(/^url\(|\)$/g, '').replace(/["']/g, ''));
    });

    expect(imports).toEqual([...LAYERS]);
  });

  it('defines every custom property that is referenced without a fallback', () => {
    const defined = new Set<string>();
    const referenced = new Map<string, string>();

    for (const layer of LAYERS) {
      parse(layer).walkDecls((decl) => {
        if (decl.prop.startsWith('--')) defined.add(decl.prop);
        for (const match of decl.value.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) {
          referenced.set(match[1]!, layer);
        }
      });
    }

    const missing = [...referenced].filter(([name]) => !defined.has(name));
    expect(missing).toEqual([]);
  });

  it('scopes the dark theme to the token layers, never to class layers', () => {
    const files = LAYERS.filter((layer) => {
      let hasDark = false;
      parse(layer).walkRules((rule) => {
        if (rule.selector.includes('[data-theme="dark"]')) hasDark = true;
      });
      return hasDark;
    });

    expect(files).toEqual(['./tokens/semantic.css', './tokens/components.css']);
  });

  it('keeps raw hex colours inside the primitive layer', () => {
    const offenders: string[] = [];
    for (const layer of LAYERS.filter((name) => name !== './tokens/primitives.css')) {
      parse(layer).walkDecls((decl) => {
        if (/#[\da-f]{3,8}\b/i.test(decl.value)) offenders.push(`${layer} ${decl.prop}`);
      });
    }

    expect(offenders).toEqual([]);
  });

  it('points every @font-face at a font file that exists', () => {
    const urls: string[] = [];
    parse('./fonts.css').walkAtRules('font-face', (rule) => {
      rule.walkDecls('src', (decl) => {
        for (const match of decl.value.matchAll(/url\("(\.[^"]+)"\)/g)) urls.push(match[1]!);
      });
    });

    expect(urls.length).toBeGreaterThan(0);
    const missing = urls.filter((url) => !existsSync(resolve(stylesDir, url)));
    expect(missing).toEqual([]);
  });
});
