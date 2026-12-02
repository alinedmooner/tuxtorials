'use client';
/**
 * Lazy entry point of the playground. CodeMirror and the runners load only
 * on lesson pages with an exercise, after the lesson text is on screen.
 *
 * @packageDocumentation
 */
import { authClient } from '@tuxtorials/auth/client';
import { Loader } from '@tuxtorials/ui';
import dynamic from 'next/dynamic';

import { completeLessonAction } from '@/app/actions/learning';

import type { PlaygroundProps } from './playground';

/** The playground, loaded on the client only. */
const LazyPlayground = dynamic(() => import('./playground').then((module) => module.Playground), {
  ssr: false,
  loading: () => (
    <div style={{ padding: 'var(--space-8)', display: 'grid', placeItems: 'center' }}>
      <Loader size={24} label="Cargando el editor" />
    </div>
  ),
});

/**
 * Exercise block of a lesson.
 *
 * Signed-in learners complete the lesson when every test passes.
 *
 * @param props - See {@link PlaygroundProps}.
 * @returns The lazily loaded playground.
 */
export function Exercise(props: PlaygroundProps) {
  const { data: session } = authClient.useSession();
  return (
    <LazyPlayground
      {...props}
      onPassed={async (code) => {
        if (!session) return;
        const result = await completeLessonAction({ lessonKey: props.lessonKey, code });
        if (result.ok) {
          window.dispatchEvent(
            new CustomEvent('tuxtorials:lesson-completed', { detail: props.lessonKey }),
          );
        }
      }}
    />
  );
}
