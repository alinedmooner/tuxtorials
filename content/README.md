# Course content

Lessons are MDX files in `content/<locale>/`, four levels deep:

```
content/es/<track>/<NN-course>/<NN-module>/<NN-lesson>.mdx
```

- Every track, course and module folder has a `meta.json` with `kind` (`track`, `course` or `module`) and a `title`. Tracks and courses also need a `description`; courses need `level` and `languageVersion`, and may list `prerequisites` (course keys such as `python/fundamentos`).
- The numeric prefix (`02-variables`) sets the order and never appears in URLs or keys: that lesson's key is `python/fundamentos/introduccion/variables`. Do not rename a slug once learners have progress on it.
- Lesson frontmatter: `title`, `description`, `duration` (minutes), `type` (`lectura`, `ejercicio`, `quiz`, `video`), `updatedAt` (`YYYY-MM-DD`) and, for exercises, `runtime` plus `exercise` (`starter`, `solution`, `filename`, `tests`).

The schemas live in `packages/content/src/schemas.ts`. `pnpm --filter @tuxtorials/content test` validates the whole tree.
