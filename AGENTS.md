# AGENTS.md

Guide for humans and coding agents working on **tuxtorials**, a platform of interactive programming courses (Java, TypeScript, Python, Go, Rust and Linux). This file is the single source of truth for how the project is built; `CLAUDE.md` only imports it.

The architecture follows `docs/architecture.md` (added later in the PoC), which adapts the research document *"tuxtorials: stack y arquitectura recomendados para la PoC (diciembre de 2026)"*.

## Stack

| Area | Choice |
|---|---|
| Runtime | Node.js 26 LTS, pinned with `devEngines.runtime` (pnpm downloads it) |
| Monorepo | Turborepo + pnpm 12 workspaces, versions pinned in the `catalog:` of `pnpm-workspace.yaml` |
| Language | TypeScript 7 (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`) |
| Web | Next.js 16.4 App Router with Cache Components, React 19.3 |
| Styles | **Pure CSS** with the Alined Labs Design System (`packages/ui`) + CSS Modules. No Tailwind, no CSS-in-JS |
| Content | MDX in `content/<locale>/` with fumadocs-mdx + fumadocs-core |
| Data | Postgres 18 (Docker locally) + Drizzle ORM |
| Auth | Better Auth (email/password, optional GitHub, admin roles) |
| Code execution | `packages/runner`: browser TypeScript, Pyodide, Docker sandbox (Java, Rust, Go, Linux) |
| Lint / format | oxlint (TS/JS), oxfmt (TS/JS/JSON), stylelint (CSS, also formats) |
| Tests | Vitest + Testing Library, Testcontainers for Postgres, Playwright for E2E |

Deployment is out of scope until the PoC is polished.

## Repository layout

```
apps/web          Next.js app: catalog, courses, lessons, dashboard
apps/admin        Instructor/admin panel
content/<locale>  Course MDX (track → course → module → lesson)
packages/ui       Design system: tokens, CSS classes, typed React components
packages/content  Content schemas, loaders and DB sync
packages/db       Drizzle schema, migrations, repositories
packages/auth     Better Auth configuration, roles and policies
packages/runner   Code execution contract and adapters
packages/editor   CodeMirror 6 facade
packages/env      Typed environment variables
packages/*        email, analytics, payments, i18n
packages/config   Shared tsconfig presets (lint and format configs live at the root)
docker/           Local Postgres and sandbox images
```

Internal packages are "just-in-time": they export TypeScript source and the Next.js apps transpile them (`transpilePackages`). Packages never import from apps.

## Commands

```sh
pnpm install            # also installs Node 26 and the git hooks
pnpm db:up              # Postgres 18 in Docker (docker/compose.yaml)
pnpm db:migrate         # apply the Drizzle migrations to DATABASE_URL
pnpm dev                # every app in watch mode
pnpm lint               # oxlint + stylelint in every package
pnpm format             # oxfmt + stylelint --fix
pnpm typecheck          # tsc --noEmit in every package
pnpm test               # Vitest in every package (db integration tests start their own Postgres with Testcontainers)
pnpm test:e2e           # Playwright against the production build
pnpm build              # production build
pnpm --filter <pkg> <script>   # run a script in a single package
```

## How we work

### Test-driven development

Every behaviour change follows **red → green → refactor**:

1. Write a failing test that describes the behaviour. Run it and see it fail for the right reason.
2. Write the minimum code that makes it pass.
3. Refactor with the tests green.

In each pull request the `test:` commit comes before the `feat:`/`fix:` commit that makes it pass. Configuration-only changes (tooling, CI) do not need a test, but anything with logic does, including React components, Server Actions, scripts and CSS-driven behaviour that can be asserted (classes, ARIA).

Test placement: `*.test.ts(x)` next to the code it covers; integration tests as `*.int.test.ts`; Playwright specs in `apps/*/e2e/`.

### Branches, commits and pull requests

- `main` is protected: no direct pushes, no force pushes, linear history, squash merge only.
- Branch names: `<type>/<short-description>`, e.g. `feat/runner-pyodide`.
- Commits follow **Conventional Commits in English**: `type(scope): imperative summary`, lowercase, no trailing period. Types: `feat`, `fix`, `test`, `refactor`, `docs`, `style`, `perf`, `build`, `ci`, `chore`, `revert`. commitlint enforces it in the `commit-msg` hook.
- Do **not** add `Co-Authored-By` trailers or any AI attribution to commits or pull requests.
- One topic per pull request. The PR title is a Conventional Commit (it becomes the squash commit). The description explains what, why and how it was tested.
- A PR merges only with CI green.

### Documentation in code

Every exported and non-trivial internal symbol carries a **TSDoc** block (`/** … */`): modules (`@packageDocumentation` or a file header), types and their fields, functions, classes, React components and their props. Use `@param`, `@returns`, `@throws`, `@example` and `@see` where they add information. Comments explain *why*; the code explains *what*.

CSS files open with a block comment describing their purpose, and each section or non-obvious rule carries a `/* … */` comment.

### Design patterns

Pick the pattern that fits the problem; do not add indirection without a reason. The patterns already in use:

| Problem | Pattern | Where |
|---|---|---|
| Swap the code execution provider without touching lessons | Strategy + Adapter + Registry | `packages/runner` |
| Shared steps of container languages | Template Method | `packages/runner` (Docker adapter) |
| Timeout, quotas and caching around any runner | Decorator | `packages/runner` |
| Expected failures (compile error, timeout, quota) | `Result` discriminated union, no exceptions for control flow | domain code |
| Data access and server-side authorisation | Repository + Data Access Layer (`server-only`) | `packages/db`, `apps/*/lib/dal` |
| Uniform, safe Server Actions | Command (`createAction`: validate → session → role → rate limit) | `apps/web/lib/actions` |
| External services without accounts | Ports & Adapters + Null Object | `email`, `analytics`, `payments` |
| Role and purchase permissions | Policy functions | `packages/auth` |
| MDX → database index | Idempotent pipeline | `packages/content` |
| Swappable editor | Facade + Factory | `packages/editor` |
| Components with parts | Compound components | `packages/ui` |
| Side effects of progress | Observer (in-process domain events) | `apps/web/lib/events` |

### Code style

- oxlint and oxfmt for TypeScript, JavaScript and JSON; stylelint for CSS. Do not disable a rule inline without a comment explaining why.
- Relative imports carry the file extension (`./catalog.ts`). Internal packages then run unchanged under Node's type stripping (scripts, fumadocs config), and `erasableSyntaxOnly` keeps out the TypeScript features Node cannot strip (enums, parameter properties, namespaces).
- Prefer named exports. No default exports except where a framework requires them (Next.js pages, layouts, configs).
- Validate every input that crosses a trust boundary with Zod (Server Actions, Route Handlers, frontmatter, environment).
- Secrets only through `packages/env`. Never read `process.env` directly elsewhere.
- Server-only modules import `server-only`.
- Schema changes: edit `packages/db/src/schema`, then `pnpm --filter @tuxtorials/db db:generate --name <change>` and commit the generated SQL. Never edit a migration that is already on `main`.

## UI and design system

Read `.agents/skills/alined-labs-design/SKILL.md` before any UI work. In short:

- Use the semantic tokens from `packages/ui`; never hard-code colours, sizes or durations.
- Reuse the `packages/ui` components before writing new markup. New components follow the same token layers and get their own tests.
- Interface copy: Spanish by default (English through i18n), sentence case, full stops, no exclamation marks, no emoji, no superlatives.
- Accessibility is part of done: visible focus, labels, 24px targets, 4.5:1 contrast in both themes, `prefers-reduced-motion`.
- Run `.agents/skills/alined-labs-design/CHECKLIST.md` before delivering a page.

## Security rules

- Learner code **never** runs in the Next.js process: browser workers or the Docker sandbox only (no network, CPU/memory/PID limits, read-only filesystem, hard timeout).
- Remote runners require authentication and are rate limited.
- Authorisation is checked on the server (Server Components, Server Actions, DAL), never only in `proxy.ts`.
- Pin exact dependency versions; Renovate proposes updates.
