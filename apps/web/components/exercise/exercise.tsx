'use client';
/**
 * Lazy entry point of the playground. CodeMirror and the runners load only
 * on lesson pages with an exercise, after the lesson text is on screen.
 *
 * Browser runtimes (TypeScript, Python) are checked locally and the lesson is
 * completed through `completeLessonAction`. Sandbox runtimes are graded on
 * the server with every test, hidden ones included.
 *
 * @packageDocumentation
 */
import { authClient } from '@tuxtorials/auth/client';
import type { Runtime } from '@tuxtorials/content';
import { err } from '@tuxtorials/result';
import { Loader } from '@tuxtorials/ui';
import dynamic from 'next/dynamic';

import { completeLessonAction, submitExerciseAction } from '@/app/actions/learning';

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

/** Runtimes graded on the server. */
const SERVER_GRADED: ReadonlySet<Runtime> = new Set([
  'sandbox-java',
  'sandbox-rust',
  'sandbox-go',
  'linux',
]);

/**
 * Tells the rest of the page that the lesson is completed.
 *
 * @param lessonKey - Lesson key.
 */
function announceCompleted(lessonKey: string): void {
  window.dispatchEvent(new CustomEvent('tuxtorials:lesson-completed', { detail: lessonKey }));
}

/**
 * Exercise block of a lesson.
 *
 * @param props - See {@link PlaygroundProps}.
 * @returns The lazily loaded playground.
 */
export function Exercise(props: PlaygroundProps) {
  const { data: session } = authClient.useSession();
  const serverGraded = SERVER_GRADED.has(props.runtime);

  return (
    <LazyPlayground
      {...props}
      {...(serverGraded
        ? {
            grade: async (code: string) => {
              const result = await submitExerciseAction({ lessonKey: props.lessonKey, code });
              if (!result.ok) {
                return err(
                  result.error.code === 'unauthenticated'
                    ? { kind: 'unauthorized' as const }
                    : { kind: 'internal' as const, message: result.error.message },
                );
              }
              return result.data;
            },
          }
        : {})}
      onPassed={async (code) => {
        if (!session) return;
        if (serverGraded) return announceCompleted(props.lessonKey);
        const result = await completeLessonAction({ lessonKey: props.lessonKey, code });
        if (result.ok) announceCompleted(props.lessonKey);
      }}
    />
  );
}
