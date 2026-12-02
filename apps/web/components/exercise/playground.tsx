'use client';
/**
 * Exercise playground: the editor with the learner's code, actions to run
 * it, check it against the lesson tests, reset it or see the solution, and
 * the output panel.
 *
 * @packageDocumentation
 */
import type { ExerciseInput, Runtime } from '@tuxtorials/content';
import { CodeEditor, LANGUAGE_NAMES, type CodeEditorHandle } from '@tuxtorials/editor';
import type { Result } from '@tuxtorials/result';
import { runExercise, type ExerciseResult, type Runner, type RunError } from '@tuxtorials/runner';
import { Badge, Button, Dialog } from '@tuxtorials/ui';
import { useRef, useState } from 'react';

import { resolveBrowserRunner } from '@/lib/runner/browser-registry';
import { DEFAULT_FILENAMES, describeRunError, summariseTests } from '@/lib/runner/messages';
import { useStoredCode } from '@/lib/runner/use-stored-code';

import styles from './playground.module.css';

/** Exercise data from the lesson frontmatter (hidden tests removed). */
export type PlaygroundExercise = ExerciseInput;

/** Props of {@link Playground}. */
export interface PlaygroundProps {
  /** Lesson key, used to keep the learner's code. */
  lessonKey: string;
  /** Lesson runtime. */
  runtime: Runtime;
  /** Starter code, solution and visible tests. */
  exercise: PlaygroundExercise;
  /** Finds the runner of a runtime; the browser registry by default. */
  resolveRunner?: (runtime: Runtime) => Result<Runner, RunError>;
  /** Called with the code when every test passes. */
  onPassed?: (code: string) => void;
  /** Grades on the server (hidden tests); replaces local checking when set. */
  grade?: (code: string) => Promise<Result<ExerciseResult, RunError>>;
}

/** What the output panel shows. */
type Outcome =
  | { kind: 'result'; mode: 'run' | 'check'; value: ExerciseResult }
  | { kind: 'error'; message: string };

/**
 * Interactive exercise.
 *
 * @param props - See {@link PlaygroundProps}.
 * @returns The playground.
 */
export function Playground({
  lessonKey,
  runtime,
  exercise,
  resolveRunner = resolveBrowserRunner,
  onPassed,
  grade,
}: PlaygroundProps) {
  const editor = useRef<CodeEditorHandle>(null);
  const stored = useStoredCode(lessonKey, exercise.starter);
  const [running, setRunning] = useState<'run' | 'check' | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const language = LANGUAGE_NAMES[runtime];
  const runner = resolveRunner(runtime);
  const tests = (exercise.tests ?? []).map((test) =>
    Object.assign({}, test, { hidden: test.hidden ?? false }),
  );

  /**
   * Runs the code, with or without the tests.
   *
   * @param mode - `run` shows the output; `check` also grades the tests.
   */
  const execute = async (mode: 'run' | 'check') => {
    if (!runner.ok) return;
    controller.current = new AbortController();
    setRunning(mode);
    setOutcome(null);
    const code = editor.current?.getValue() ?? '';
    const result =
      mode === 'check' && grade
        ? await grade(code)
        : await runExercise(runner.value, {
            files: [{ name: exercise.filename ?? DEFAULT_FILENAMES[runtime], content: code }],
            tests: mode === 'check' ? tests : [],
            signal: controller.current.signal,
          });
    setRunning(null);
    if (result.ok && mode === 'check' && result.value.passed && (tests.length > 0 || grade))
      onPassed?.(code);
    setOutcome(
      result.ok
        ? { kind: 'result', mode, value: result.value }
        : { kind: 'error', message: describeRunError(result.error, runtime) },
    );
  };

  /** Restores the starter code. */
  const reset = () => {
    editor.current?.setValue(exercise.starter);
    stored.clear();
    setOutcome(null);
  };

  const passedCount =
    outcome?.kind === 'result' ? outcome.value.tests.filter((test) => test.passed).length : 0;
  const completed =
    outcome?.kind === 'result' &&
    outcome.mode === 'check' &&
    outcome.value.passed &&
    outcome.value.tests.length > 0;

  return (
    <section className={styles.playground} aria-label="Ejercicio interactivo">
      <div className={styles.toolbar}>
        <span className={`al-mono ${styles.file}`}>
          {exercise.filename ?? DEFAULT_FILENAMES[runtime]} · {language}
        </span>
        <div className="al-cluster">
          {exercise.solution ? (
            <Button variant="ghost" size="sm" onClick={() => setShowSolution(true)}>
              Ver solución
            </Button>
          ) : null}
          <Button variant="ghost" size="sm" icon="rotate-ccw" onClick={reset}>
            Reiniciar
          </Button>
          {running ? (
            <Button
              variant="secondary"
              size="sm"
              icon="x"
              onClick={() => controller.current?.abort()}
            >
              Detener
            </Button>
          ) : null}
          <Button
            variant="secondary"
            size="sm"
            icon="play"
            disabled={!runner.ok || running !== null}
            loading={running === 'run'}
            onClick={() => execute('run')}
          >
            Ejecutar
          </Button>
          {tests.length > 0 ? (
            <Button
              size="sm"
              icon="check"
              disabled={!runner.ok || running !== null}
              loading={running === 'check'}
              onClick={() => execute('check')}
            >
              Comprobar
            </Button>
          ) : null}
        </div>
      </div>

      <CodeEditor
        ref={editor}
        runtime={runtime}
        label={`Código del ejercicio (${language})`}
        defaultValue={stored.initial}
        onChange={stored.save}
        className={styles.editor}
      />

      <div className={styles.output} aria-live="polite">
        {!runner.ok ? (
          <p className={styles.notice}>{describeRunError(runner.error, runtime)}</p>
        ) : null}
        {outcome?.kind === 'error' ? <p className={styles.error}>{outcome.message}</p> : null}
        {outcome?.kind === 'result' ? (
          <>
            {outcome.value.stdout.trim() || outcome.value.stderr.trim() ? (
              <pre className={styles.console}>
                {outcome.value.stdout ? <span>{outcome.value.stdout.trimEnd()}</span> : null}
                {outcome.value.stderr ? (
                  <span className={styles.stderr}>{outcome.value.stderr.trimEnd()}</span>
                ) : null}
              </pre>
            ) : (
              <p className={styles.notice}>El programa no escribió nada.</p>
            )}
            <p className={styles.meta}>
              {Math.round(outcome.value.durationMs)} ms · código de salida {outcome.value.exitCode}
            </p>
            {outcome.mode === 'check' ? (
              <>
                <p className={styles.summary}>
                  {summariseTests(passedCount, outcome.value.tests.length)}
                </p>
                <ul className={styles.tests} aria-label="Resultados de los tests">
                  {outcome.value.tests.map((test) => (
                    <li key={test.name}>
                      <Badge tone={test.passed ? 'success' : 'danger'} dot size="sm">
                        {test.passed ? 'Superado' : 'Falla'}
                      </Badge>
                      <span>{test.name}</span>
                      {!test.passed && test.expected !== undefined ? (
                        <dl className={styles.diff}>
                          <dt>Esperado</dt>
                          <dd>
                            <pre>{test.expected}</pre>
                          </dd>
                          <dt>Obtenido</dt>
                          <dd>
                            <pre>{test.actual || '(nada)'}</pre>
                          </dd>
                        </dl>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </>
        ) : null}
        <p role="status" className={completed ? styles.done : 'al-visually-hidden'}>
          {completed ? 'Ejercicio completado.' : ''}
        </p>
      </div>

      {exercise.solution ? (
        <Dialog
          open={showSolution}
          onClose={() => setShowSolution(false)}
          title="Solución"
          size="lg"
        >
          <CodeEditor
            runtime={runtime}
            label={`Solución (${language})`}
            defaultValue={exercise.solution}
            readOnly
          />
        </Dialog>
      ) : null}
    </section>
  );
}
