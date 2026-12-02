/**
 * Learner dashboard (`/panel`): enrolled courses with progress. Personal and
 * dynamic, so its content streams inside a Suspense boundary while the
 * static shell renders at once.
 *
 * @packageDocumentation
 */
import { Loader } from '@tuxtorials/ui';
import type { Metadata } from 'next';
import { Suspense } from 'react';

import { DashboardView } from '@/components/learning/dashboard-view';
import { requireSession } from '@/lib/auth/server';
import { dashboardSummaries } from '@/lib/learning/service';

/** Page metadata. */
export const metadata: Metadata = { title: 'Mi panel', robots: { index: false } };

/**
 * Loads the dashboard data for the signed-in learner.
 *
 * @returns The dashboard.
 */
async function Dashboard() {
  const session = await requireSession('/panel');
  return (
    <DashboardView name={session.user.name} courses={await dashboardSummaries(session.user.id)} />
  );
}

/**
 * Dashboard page.
 *
 * @returns The page.
 */
export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="al-container" style={{ paddingBlock: 'var(--space-16)' }}>
          <Loader size={24} label="Cargando tu panel" />
        </div>
      }
    >
      <Dashboard />
    </Suspense>
  );
}
