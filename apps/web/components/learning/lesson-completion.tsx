'use client';
/**
 * "Mark as completed" control at the end of a lesson. Exercises complete
 * themselves when their tests pass; reading lessons use this button.
 *
 * @packageDocumentation
 */
import { authClient } from '@tuxtorials/auth/client';
import { Badge, Button } from '@tuxtorials/ui';
import { useEffect, useState, useTransition } from 'react';

import { completeLessonAction, getCompletedLessonsAction } from '@/app/actions/learning';

/**
 * Completion control.
 *
 * @param props - Component props.
 * @param props.lessonKey - Lesson key.
 * @param props.courseKey - Course key.
 * @param props.manual - Whether the learner completes it by hand (reading lessons).
 * @returns The control, or nothing for anonymous visitors.
 */
export function LessonCompletion({
  lessonKey,
  courseKey,
  manual,
}: {
  lessonKey: string;
  courseKey: string;
  manual: boolean;
}) {
  const { data: session } = authClient.useSession();
  const [completed, setCompleted] = useState(false);
  const [pending, startTransition] = useTransition();

  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    let active = true;
    /** Loads whether this lesson is already completed. */
    const load = async () => {
      const result = await getCompletedLessonsAction({ courseKey });
      if (active && result.ok) setCompleted(result.data.includes(lessonKey));
    };
    void load();
    return () => {
      active = false;
    };
  }, [courseKey, lessonKey, userId]);

  useEffect(() => {
    /**
     * Reflects completions coming from the exercise playground.
     *
     * @param event - `tuxtorials:lesson-completed` event.
     */
    const onCompleted = (event: Event) => {
      if ((event as CustomEvent<string>).detail === lessonKey) setCompleted(true);
    };
    window.addEventListener('tuxtorials:lesson-completed', onCompleted);
    return () => window.removeEventListener('tuxtorials:lesson-completed', onCompleted);
  }, [lessonKey]);

  if (!session) return null;
  if (completed) {
    return (
      <Badge tone="success" dot>
        Lección completada
      </Badge>
    );
  }
  if (!manual) return null;
  return (
    <Button
      variant="secondary"
      icon="check"
      loading={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await completeLessonAction({ lessonKey });
          if (result.ok) setCompleted(true);
        })
      }
    >
      Marcar como completada
    </Button>
  );
}
