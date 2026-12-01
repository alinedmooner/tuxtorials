/**
 * The six tracks of the PoC, shown on the home page until the course
 * catalogue is read from the content package.
 *
 * @packageDocumentation
 */

/** A technology track. */
export interface TrackSummary {
  /** URL slug. */
  slug: string;
  /** Display name. */
  title: string;
  /** One sentence. */
  description: string;
}

/** Tracks in display order. */
export const TRACKS: readonly TrackSummary[] = [
  {
    slug: 'typescript',
    title: 'TypeScript',
    description: 'Tipos, funciones y módulos, en el navegador.',
  },
  { slug: 'python', title: 'Python', description: 'Del primer print a las estructuras de datos.' },
  { slug: 'java', title: 'Java', description: 'Clases, colecciones y el compilador.' },
  { slug: 'go', title: 'Go', description: 'Concurrencia simple con goroutines y canales.' },
  { slug: 'rust', title: 'Rust', description: 'Propiedad, préstamos y tipos seguros.' },
  { slug: 'linux', title: 'Linux', description: 'La terminal, archivos, procesos y permisos.' },
];
