/**
 * Public API of the content model.
 *
 * @packageDocumentation
 */
export {
  buildCatalog,
  type Catalog,
  type CatalogIssue,
  type ContentEntry,
  type Course,
  type Lesson,
  type Module,
  type Track,
} from './catalog.ts';
export { courseLessons, lessonNeighbours, type LessonNeighbours } from './navigation.ts';
export {
  LESSON_TYPES,
  LEVELS,
  META_KINDS,
  RUNTIMES,
  exerciseSchema,
  exerciseTestSchema,
  lessonFrontmatterSchema,
  metaSchema,
  type ExerciseInput,
  type LessonFrontmatter,
  type LessonType,
  type Level,
  type Meta,
  type MetaKind,
  type Runtime,
} from './schemas.ts';
export { parseSegment, type Segment } from './segments.ts';
export {
  catalogSnapshot,
  type CatalogSnapshot,
  type SnapshotCourse,
  type SnapshotLesson,
  type SnapshotModule,
} from './snapshot.ts';
export {
  gradeQuiz,
  publicQuiz,
  quizQuestionSchema,
  quizSchema,
  type PublicQuiz,
  type Quiz,
  type QuizGrade,
} from './quiz.ts';
