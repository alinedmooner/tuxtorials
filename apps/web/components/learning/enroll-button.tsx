'use client';
/**
 * Enrolment control of a course page: sign in, enrol, or show progress.
 * It loads the learner state on the client so the course page stays static.
 *
 * @packageDocumentation
 */
import { authClient } from '@tuxtorials/auth/client';
import { useEffect, useState, useTransition } from 'react';

import { enrollAction, getCourseStateAction } from '@/app/actions/learning';

import { EnrollView, type EnrollState } from './enroll-view';

/**
 * Enrolment control bound to the session and the learning actions.
 *
 * @param props - Component props.
 * @param props.courseKey - Course key.
 * @param props.courseHref - Course page URL.
 * @returns The control.
 */
export function EnrollButton({ courseKey, courseHref }: { courseKey: string; courseHref: string }) {
  const { data: session, isPending } = authClient.useSession();
  // Server-side state of a signed-in learner; anonymous and loading states
  // are derived from the session during render.
  const [loaded, setLoaded] = useState<EnrollState | null>(null);
  const [pending, startTransition] = useTransition();
  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    /** Loads the learner's enrolment and progress. */
    const load = async () => {
      const result = await getCourseStateAction({ courseKey });
      if (!active) return;
      setLoaded(
        result.ok && result.data.enrolled
          ? { kind: 'enrolled', completed: result.data.completed, total: result.data.total }
          : { kind: 'available' },
      );
    };
    void load();
    return () => {
      active = false;
    };
  }, [courseKey, userId]);

  const state: EnrollState = isPending
    ? { kind: 'loading' }
    : !session
      ? { kind: 'anonymous' }
      : (loaded ?? { kind: 'loading' });

  return (
    <EnrollView
      state={state}
      courseHref={courseHref}
      pending={pending}
      onEnroll={() =>
        startTransition(async () => {
          const result = await enrollAction({ courseKey });
          if (result.ok)
            setLoaded({
              kind: 'enrolled',
              completed: result.data.completed,
              total: result.data.total,
            });
        })
      }
    />
  );
}
