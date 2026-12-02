/**
 * Zod schemas of the course content: lesson frontmatter and the `meta.json`
 * files of tracks, courses and modules. They run at build time (through
 * fumadocs-mdx) and when the catalogue is built, so invalid content fails
 * the build instead of reaching learners.
 *
 * @packageDocumentation
 */
import * as z from 'zod';

import { quizSchema } from './quiz.ts';

/** Execution environments a lesson can declare. */
export const RUNTIMES = [
  'browser-ts',
  'pyodide',
  'sandbox-java',
  'sandbox-rust',
  'sandbox-go',
  'linux',
] as const;

/** An execution environment. */
export type Runtime = (typeof RUNTIMES)[number];

/** Kinds of lesson. */
export const LESSON_TYPES = ['lectura', 'ejercicio', 'quiz', 'video'] as const;

/** A kind of lesson. */
export type LessonType = (typeof LESSON_TYPES)[number];

/** Course levels, in increasing difficulty. */
export const LEVELS = ['basico', 'intermedio', 'avanzado'] as const;

/** A course level. */
export type Level = (typeof LEVELS)[number];

/** One automatic check of an exercise, compared against the program output. */
export const exerciseTestSchema = z.object({
  /** Short description shown to the learner. */
  name: z.string().min(1),
  /** Standard input fed to the program. */
  stdin: z.string().optional(),
  /** Exact expected standard output. */
  stdout: z.string().optional(),
  /** Text the output must contain. */
  contains: z.string().optional(),
  /** Hidden checks run only on submission (their details are not shown). */
  hidden: z.boolean().default(false),
});

/** An exercise attached to a lesson. */
export const exerciseSchema = z.object({
  /** Code the editor starts with. */
  starter: z.string(),
  /** Reference solution, revealed on request. */
  solution: z.string().optional(),
  /** Name of the main file inside the sandbox (e.g. `Main.java`). */
  filename: z.string().optional(),
  /** Automatic checks. */
  tests: z.array(exerciseTestSchema).default([]),
});

/** Exercise as written in frontmatter (defaults not yet applied). */
export type ExerciseInput = z.input<typeof exerciseSchema>;

/** Lesson frontmatter. */
export const lessonFrontmatterSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1),
    /** Estimated minutes. */
    duration: z.number().int().positive(),
    type: z.enum(LESSON_TYPES),
    runtime: z.enum(RUNTIMES).optional(),
    /** Language version the lesson was written for, e.g. `Python 3.14`. */
    languageVersion: z.string().optional(),
    exercise: exerciseSchema.optional(),
    quiz: quizSchema.optional(),
    /** Last review date (ISO `YYYY-MM-DD`). */
    updatedAt: z.iso.date(),
  })
  .superRefine((lesson, context) => {
    if (lesson.type === 'quiz' && !lesson.quiz) {
      context.addIssue({ code: 'custom', path: ['quiz'], message: 'quiz lessons need questions' });
    }
    if (lesson.type !== 'ejercicio') return;
    if (!lesson.runtime) {
      context.addIssue({ code: 'custom', path: ['runtime'], message: 'exercises need a runtime' });
    }
    if (!lesson.exercise) {
      context.addIssue({
        code: 'custom',
        path: ['exercise'],
        message: 'exercises need starter code',
      });
    }
  });

/** Parsed lesson frontmatter. */
export type LessonFrontmatter = z.infer<typeof lessonFrontmatterSchema>;

/** Kinds of `meta.json`, one per folder depth. */
export const META_KINDS = ['track', 'course', 'module'] as const;

/** A kind of `meta.json`. */
export type MetaKind = (typeof META_KINDS)[number];

/**
 * `meta.json` of a track, course or module. It also accepts the fields
 * fumadocs reads for its page tree (`pages`, `defaultOpen`…).
 */
export const metaSchema = z
  .object({
    kind: z.enum(META_KINDS),
    title: z.string().min(1),
    description: z.string().optional(),
    /** Explicit order, for folders without a numeric prefix. */
    order: z.number().int().optional(),
    /** Course level. */
    level: z.enum(LEVELS).optional(),
    /** Course language version. */
    languageVersion: z.string().optional(),
    /** Keys of the courses to finish first, e.g. `python/fundamentos`. */
    prerequisites: z.array(z.string()).default([]),
    /** Drafts are hidden from the catalogue. */
    status: z.enum(['draft', 'published']).default('published'),
    // fumadocs page tree fields
    pages: z.array(z.string()).optional(),
    icon: z.string().optional(),
    defaultOpen: z.boolean().optional(),
    root: z.boolean().optional(),
  })
  .superRefine((meta, context) => {
    if (meta.kind === 'module') return;
    if (!meta.description) {
      context.addIssue({
        code: 'custom',
        path: ['description'],
        message: `${meta.kind}s need a description`,
      });
    }
    if (meta.kind !== 'course') return;
    if (!meta.level)
      context.addIssue({ code: 'custom', path: ['level'], message: 'courses need a level' });
    if (!meta.languageVersion) {
      context.addIssue({
        code: 'custom',
        path: ['languageVersion'],
        message: 'courses need a languageVersion',
      });
    }
  });

/** Parsed `meta.json`. */
export type Meta = z.infer<typeof metaSchema>;
