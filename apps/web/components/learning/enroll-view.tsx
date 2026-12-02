/**
 * Presentation of the course enrolment control.
 *
 * @packageDocumentation
 */
import { Button } from '@tuxtorials/ui';
import type { Route } from 'next';
import Link from 'next/link';

import { ProgressBar } from './progress-bar';

/** What the control shows. */
export type EnrollState =
  | { kind: 'loading' }
  | { kind: 'anonymous' }
  | { kind: 'available' }
  | { kind: 'enrolled'; completed: number; total: number };

/** Props of {@link EnrollView}. */
export interface EnrollViewProps {
  /** Current state. */
  state: EnrollState;
  /** URL of the course page, to come back after signing in. */
  courseHref: string;
  /** Enrols the learner. */
  onEnroll: () => void;
  /** Whether an enrolment is in flight. */
  pending?: boolean;
}

/**
 * Presentation of the control.
 *
 * @param props - See {@link EnrollViewProps}.
 * @returns The control.
 */
export function EnrollView({ state, courseHref, onEnroll, pending = false }: EnrollViewProps) {
  if (state.kind === 'loading') return <div style={{ minHeight: 'var(--btn-h)' }} />;
  if (state.kind === 'anonymous') {
    return (
      <Link href={`/entrar?siguiente=${encodeURIComponent(courseHref)}` as Route}>
        Entra para guardar tu progreso
      </Link>
    );
  }
  if (state.kind === 'available') {
    return (
      <Button variant="secondary" onClick={onEnroll} loading={pending}>
        Inscribirme
      </Button>
    );
  }
  const percent = state.total === 0 ? 0 : Math.round((state.completed / state.total) * 100);
  return (
    <div className="al-stack" style={{ maxWidth: '24rem' }}>
      <ProgressBar value={percent} label="Progreso del curso" />
      <p className="al-muted">
        {state.completed} de {state.total} lecciones completadas.
      </p>
    </div>
  );
}
