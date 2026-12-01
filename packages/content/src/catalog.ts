/**
 * Catalogue builder: turns the flat list of content files into the
 * track → course → module → lesson tree.
 *
 * It is a validation pipeline: parse every entry, check the structure, check
 * the prerequisite graph, then assemble. Every problem is collected and
 * returned together so an author fixes the content in one pass. The builder
 * knows nothing about fumadocs or the file system; the app adapts its content
 * source into {@link ContentEntry} values.
 *
 * @packageDocumentation
 */
import { err, ok, type Result } from '@tuxtorials/result';

import {
  lessonFrontmatterSchema,
  metaSchema,
  type LessonFrontmatter,
  type Meta,
  type MetaKind,
} from './schemas.ts';
import { parseSegment, type Segment } from './segments.ts';

/** A content file as the catalogue sees it. */
export interface ContentEntry {
  /** `meta` for `meta.json`, `lesson` for an MDX lesson. */
  kind: 'meta' | 'lesson';
  /** Folder (meta) or file without extension (lesson), split into segments. */
  path: string[];
  /** Raw frontmatter or JSON content, validated here. */
  data: unknown;
}

/** A problem found while building the catalogue. */
export interface CatalogIssue {
  /** Content path the issue refers to. */
  path: string;
  /** What is wrong. */
  message: string;
}

/** A lesson in the catalogue. */
export interface Lesson extends LessonFrontmatter {
  /** Stable key, `track/course/module/lesson` without order prefixes. */
  key: string;
  /** Lesson slug. */
  slug: string;
  /** Reading order inside its module. */
  order: number;
  /** Key of its course. */
  courseKey: string;
  /** Key of its module. */
  moduleKey: string;
  /** Original path segments, to look the file up in the content source. */
  sourcePath: string[];
}

/** A module (chapter) of a course. */
export interface Module {
  /** Stable key, `track/course/module`. */
  key: string;
  /** Module slug. */
  slug: string;
  /** Title. */
  title: string;
  /** Optional summary. */
  description?: string | undefined;
  /** Reading order inside its course. */
  order: number;
  /** Lessons in reading order. */
  lessons: Lesson[];
}

/** A course. */
export interface Course {
  /** Stable key, `track/course`. */
  key: string;
  /** Slug of its track. */
  trackSlug: string;
  /** Course slug. */
  slug: string;
  /** Title. */
  title: string;
  /** One or two sentences. */
  description: string;
  /** Difficulty. */
  level: NonNullable<Meta['level']>;
  /** Language version the course targets. */
  languageVersion: string;
  /** Keys of the courses to finish first. */
  prerequisites: string[];
  /** Publication status. */
  status: Meta['status'];
  /** Display order inside its track. */
  order: number;
  /** Modules in reading order. */
  modules: Module[];
}

/** A technology track. */
export interface Track {
  /** Track slug. */
  slug: string;
  /** Title. */
  title: string;
  /** One sentence. */
  description: string;
  /** Display order. */
  order: number;
  /** Courses in order. */
  courses: Course[];
}

/** The whole catalogue of one locale. */
export interface Catalog {
  /** Tracks in display order. */
  tracks: Track[];
  /** Courses by key. */
  courses: Map<string, Course>;
  /** Lessons by key. */
  lessons: Map<string, Lesson>;
}

/** Meta kind expected at each folder depth. */
const KIND_BY_DEPTH: Record<number, MetaKind> = { 1: 'track', 2: 'course', 3: 'module' };

/** A validated meta entry with its parsed segments. */
interface ParsedMeta {
  path: string[];
  segments: Segment[];
  meta: Meta;
}

/** A validated lesson entry with its parsed segments. */
interface ParsedLesson {
  path: string[];
  segments: Segment[];
  frontmatter: LessonFrontmatter;
}

/**
 * Formats Zod issues into catalogue issues.
 *
 * @param path - Content path.
 * @param issues - Zod issues.
 * @returns One catalogue issue per Zod issue.
 */
function fromZod(
  path: string,
  issues: readonly { path: PropertyKey[]; message: string }[],
): CatalogIssue[] {
  return issues.map((issue) => ({
    path,
    message: `${issue.path.map(String).join('.') || '(root)'}: ${issue.message}`,
  }));
}

/**
 * Parses the segments of a path, reporting invalid names.
 *
 * @param path - Path segments.
 * @param issues - Issue sink.
 * @returns The parsed segments, or `null` when one is invalid.
 */
function parseSegments(path: string[], issues: CatalogIssue[]): Segment[] | null {
  try {
    return path.map(parseSegment);
  } catch (error) {
    issues.push({ path: path.join('/'), message: (error as Error).message });
    return null;
  }
}

/**
 * Sorts by order prefix (or explicit order), then by slug.
 *
 * @param a - First item.
 * @param b - Second item.
 * @returns Comparison result.
 */
function byOrder(a: { order: number; slug: string }, b: { order: number; slug: string }) {
  return a.order - b.order || a.slug.localeCompare(b.slug);
}

/**
 * Finds a prerequisite cycle with a depth-first search.
 *
 * @param courses - Courses by key.
 * @returns The keys forming a cycle, or `null`.
 */
function findCycle(courses: Map<string, Course>): string[] | null {
  const state = new Map<string, 'visiting' | 'done'>();
  const stack: string[] = [];

  /**
   * Visits a course and its prerequisites.
   *
   * @param key - Course key.
   * @returns The cycle found below this course, or `null`.
   */
  const visit = (key: string): string[] | null => {
    if (state.get(key) === 'done') return null;
    if (state.get(key) === 'visiting') return [...stack.slice(stack.indexOf(key)), key];
    state.set(key, 'visiting');
    stack.push(key);
    for (const next of courses.get(key)?.prerequisites ?? []) {
      const cycle = visit(next);
      if (cycle) return cycle;
    }
    stack.pop();
    state.set(key, 'done');
    return null;
  };

  for (const key of courses.keys()) {
    const cycle = visit(key);
    if (cycle) return cycle;
  }
  return null;
}

/**
 * Builds and validates the catalogue.
 *
 * @param entries - Every `meta.json` and lesson of one locale.
 * @returns The catalogue, or every issue found.
 */
export function buildCatalog(entries: readonly ContentEntry[]): Result<Catalog, CatalogIssue[]> {
  const issues: CatalogIssue[] = [];
  const metas = new Map<string, ParsedMeta>();
  const lessons: ParsedLesson[] = [];

  // 1. Parse and validate every entry.
  for (const entry of entries) {
    const pathText = entry.path.join('/');
    const segments = parseSegments(entry.path, issues);
    if (!segments) continue;

    if (entry.kind === 'meta') {
      // The depth check reads the raw kind first so a misplaced, otherwise
      // invalid meta reports both problems.
      const expected = KIND_BY_DEPTH[entry.path.length];
      const declared = (entry.data as { kind?: unknown } | null)?.kind;
      const misplaced = declared !== expected;
      if (misplaced) {
        issues.push({
          path: pathText,
          message: `kind "${String(declared)}" found where a ${expected ?? 'lesson'} belongs`,
        });
      }
      const parsed = metaSchema.safeParse(entry.data);
      if (!parsed.success) issues.push(...fromZod(pathText, parsed.error.issues));
      if (parsed.success && !misplaced)
        metas.set(pathText, { path: entry.path, segments, meta: parsed.data });
      continue;
    }

    if (entry.path.length !== 4) {
      issues.push({ path: pathText, message: 'lessons must sit at track/course/module/lesson' });
      continue;
    }
    const parsed = lessonFrontmatterSchema.safeParse(entry.data);
    if (!parsed.success) {
      issues.push(...fromZod(pathText, parsed.error.issues));
      continue;
    }
    lessons.push({ path: entry.path, segments, frontmatter: parsed.data });
  }

  // 2. Assemble the tree, checking that every level has its meta.
  const tracks = new Map<string, Track>();
  const courses = new Map<string, Course>();
  const modules = new Map<string, Module>();
  const lessonIndex = new Map<string, Lesson>();

  for (const { path, segments, meta } of [...metas.values()].toSorted(
    (a, b) => a.path.length - b.path.length,
  )) {
    const slugs = segments.map((segment) => segment.slug);
    const own = segments.at(-1);
    if (!own) continue;
    const key = slugs.join('/');
    const order = meta.order ?? own.order;
    const parentKey = slugs.slice(0, -1).join('/');
    /**
     * Reports a folder whose parent level has no meta.
     *
     * @param kind - Kind of the missing parent.
     */
    const parentMissing = (kind: string) => {
      issues.push({ path: path.join('/'), message: `missing ${kind} meta for "${parentKey}"` });
    };

    if (meta.kind === 'track') {
      if (tracks.has(key))
        issues.push({ path: path.join('/'), message: `duplicate track key "${key}"` });
      tracks.set(key, {
        slug: key,
        title: meta.title,
        description: meta.description ?? '',
        courses: [],
        order,
      });
    } else if (meta.kind === 'course') {
      const track = tracks.get(parentKey);
      if (!track) {
        parentMissing('track');
        continue;
      }
      if (courses.has(key))
        issues.push({ path: path.join('/'), message: `duplicate course key "${key}"` });
      // The schema guarantees both for courses; the guard narrows the types.
      if (!meta.level || !meta.languageVersion) continue;
      const course: Course = {
        key,
        trackSlug: track.slug,
        slug: own.slug,
        title: meta.title,
        description: meta.description ?? '',
        level: meta.level,
        languageVersion: meta.languageVersion,
        prerequisites: meta.prerequisites,
        status: meta.status,
        modules: [],
        order,
      };
      courses.set(key, course);
      track.courses.push(course);
    } else {
      const course = courses.get(parentKey);
      if (!course) {
        parentMissing('course');
        continue;
      }
      if (modules.has(key))
        issues.push({ path: path.join('/'), message: `duplicate module key "${key}"` });
      const chapter: Module = {
        key,
        slug: own.slug,
        title: meta.title,
        description: meta.description,
        lessons: [],
        order,
      };
      modules.set(key, chapter);
      course.modules.push(chapter);
    }
  }

  for (const { path, segments, frontmatter } of lessons) {
    const slugs = segments.map((segment) => segment.slug);
    const own = segments[3];
    if (!own) continue;
    const key = slugs.join('/');
    const moduleKey = slugs.slice(0, 3).join('/');
    const chapter = modules.get(moduleKey);
    if (!chapter) {
      issues.push({ path: path.join('/'), message: `missing module meta for "${moduleKey}"` });
      continue;
    }
    if (lessonIndex.has(key)) {
      issues.push({ path: path.join('/'), message: `duplicate lesson key "${key}"` });
      continue;
    }
    const lesson: Lesson = {
      ...frontmatter,
      key,
      slug: own.slug,
      order: own.order,
      courseKey: slugs.slice(0, 2).join('/'),
      moduleKey,
      sourcePath: path,
    };
    lessonIndex.set(key, lesson);
    chapter.lessons.push(lesson);
  }

  // 3. Validate the prerequisite graph.
  for (const course of courses.values()) {
    for (const prerequisite of course.prerequisites) {
      if (!courses.has(prerequisite)) {
        issues.push({ path: course.key, message: `unknown prerequisite ${prerequisite}` });
      }
    }
  }
  if (issues.length === 0) {
    const cycle = findCycle(courses);
    if (cycle)
      issues.push({ path: cycle.join(' → '), message: `prerequisite cycle: ${cycle.join(' → ')}` });
  }

  if (issues.length > 0) return err(issues);

  // 4. Order every level.
  for (const chapter of modules.values()) chapter.lessons.sort(byOrder);
  for (const course of courses.values()) course.modules.sort(byOrder);
  for (const track of tracks.values()) track.courses.sort(byOrder);

  return ok({
    tracks: [...tracks.values()].toSorted(byOrder),
    courses,
    lessons: lessonIndex,
  });
}
