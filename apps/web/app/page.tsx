/**
 * Home page.
 *
 * @packageDocumentation
 */
import { HomeView } from '@/components/home/home-view';
import { getCatalog } from '@/lib/content/catalog';

export const ensureStatic = 'navigation';

/**
 * Home page: the hero and the tracks of the catalogue.
 *
 * @returns The page content.
 */
export default function HomePage() {
  return <HomeView tracks={getCatalog().tracks} />;
}
