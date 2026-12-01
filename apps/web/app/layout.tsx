/**
 * Root layout: document shell, design system styles, theme bootstrapping,
 * skip link, header and footer.
 *
 * @packageDocumentation
 */
import '@tuxtorials/ui/styles.css';
import './app.css';
import './lesson-prose.css';

import { publicEnv } from '@tuxtorials/env/public';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { themeInitScript } from '@/lib/theme';

/** Default metadata; pages extend it. */
export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_APP_URL),
  alternates: { canonical: './' },
  openGraph: { siteName: 'tuxtorials', locale: 'es_ES', type: 'website' },
  title: { default: 'tuxtorials', template: '%s · tuxtorials' },
  description:
    'Cursos interactivos de programación: Java, TypeScript, Python, Go, Rust y Linux, con ejercicios que se ejecutan en la lección.',
  applicationName: 'tuxtorials',
};

/** Viewport and theme colour for both schemes. */
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafa' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
};

/**
 * Root layout.
 *
 * @param props - Layout props.
 * @param props.children - The current page.
 * @returns The HTML document.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-theme is set before hydration by the init script.
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* oxlint-disable-next-line react/no-danger -- static, first-party script that must run before paint to avoid a theme flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a className="al-skip" href="#contenido">
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="contenido">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
