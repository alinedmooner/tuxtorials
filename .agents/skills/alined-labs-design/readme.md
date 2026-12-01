# Alined Labs Design System

Alined Labs is the personal company of a freelance designer/consultant. One brand, one voice, one product surface for now: the studio's own website (work, services, contact). The system exists so that every artifact — site, proposal, deck, prototype — comes out of the same small, deliberate kit, and so that AI agents can build against it without guessing.

Brief, verbatim intent: an original, modern and professional design that grows out of the logo; nothing overboard — something that works, that doesn't make the user think, that is self-explanatory. "Swiss design" with modern animations, and 3D used where it serves the interface, as a mark of craft rather than decoration. Black and white for now; colour will be introduced later.

## Sources

- `assets/brand-sheet-1a.png` — the brand sheet as provided (2880×2360, "1A · Tres puntos en diagonal, en negro"): the mark on white and on black, icon sizes 96/64/48/32/16, and the lockup on both grounds. This is the identity's source of truth.
- `uploads/` — the original uploads (the sheet, plus two earlier ring logos that are no longer the brand).
- No Figma, codebase, copy deck or existing product was provided. Everything beyond the sheet (type choice, colour aliases, components, screens) is authored here and open to revision.

## The mark

Three equal dots on a 45° diagonal, rising from bottom-left to top-right, each centre offset by exactly one diameter from the next. Flat, monochrome, no outlines. It reads as alignment, progress, a path: "aligned" → Alined. The construction, measured from the sheet:

- Dots of diameter *d* at (1,3), (2,2), (3,1) on a 4×4 grid: the visible mark spans 3*d*, the frame 4*d*, leaving half a dot of clear space on every side. The sheet's icon sizes (96 … 16) are frame sizes.
- Because the geometry is three circles, the mark ships as **SVG** and is exact at any size — 16px included. There is no minimum size.
- Same mark in light and dark; only the fill flips (#000000 on light, #FFFFFF on dark). Never rotate the diagonal, outline, tint, re-space or change the count.

The system takes three things from it: **the dot** (status, nav indicator, list marker, loader), **the diagonal** (reveals arrive from bottom-left, arrows and hover nudges go up-right, `arrow-up-right` is the brand arrow), and **the sequence of three** (steps, loader timing).

## Content fundamentals

**Voice.** Direct, plain, confident, specific. A craftsperson talking to a client, not a brand talking to a market. Short declarative sentences. Concrete nouns over abstractions. Numbers where they help ("6 weeks", "3 screens"), never as decoration.

**Person.** First person singular ("I design…", "I'll send a proposal…") because it is a personal company; the studio name is used in the third person only in legal/footer copy ("© Alined Labs"). Address the reader as "you". Switch to "we" only if collaborators join.

**Casing.** Sentence case everywhere: headings, buttons, navigation, labels. The wordmark is always lowercase (`alined labs`); in prose the name is "Alined Labs". The only uppercase is the mono eyebrow label (`01 · SERVICES`), a typographic device, not shouting. Never title case.

**Punctuation.** Full stops on sentences, including one-line descriptions. No exclamation marks. The middle dot (·) separates parts of an eyebrow or metadata line (`ALINED LABS · LOGO · ELEGIDO`, `2025 · Fintech`); em dashes are not used. No ellipses.

**Vocabulary.** Say what the thing is: "Work", "Services", "About", "Contact", "Start a project", "Send". Avoid marketing superlatives ("world-class", "cutting-edge", "seamless"), filler verbs ("leverage", "empower"), and tech-mysticism ("AI-powered"). Prefer "design", "build", "ship", "fix".

**Emoji.** Never. **Icons in copy.** Only the arrow as a link affordance, drawn as an icon, not typed.

**Microcopy examples.**
- Button: `Start a project` · `Send message` · `View work` · `Cancel`
- Empty state: `No messages yet.`
- Error: `That email doesn't look right.`
- Success toast: `Message sent. I'll reply within two working days.`
- Form label: `What are you building?` with helper `A sentence is enough.`
- Footer: `Alined Labs · independent design & engineering. Based in Madrid, working everywhere.` (placeholder location; replace)

## Token architecture

Three layers, each referencing the one below (the structure UI UX Pro Max's design-system skill prescribes; our existing names were kept, nothing was renamed):

1. **Primitive** — `tokens/primitives.css`. Raw values: the colour ramps, type scale, space scale, radii, durations, easings, z-index. Never referenced by components directly.
2. **Semantic** — `tokens/semantic.css`. Purpose aliases: `--bg`, `--text-body`, `--border-hairline`, `--primary`, status colours, `--type-*` roles, layout, shadows, focus, motion roles. **Pages reach for this layer.** The dark theme (`[data-theme="dark"]`) overrides only this layer.
3. **Component** — `tokens/components.css`. Per-component tokens (`--btn-*`, `--input-*`, `--card-*`, `--badge-*`, `--tag-*`, `--tab-*`, `--dialog-*`, `--toast-*`, `--tooltip-*`, `--loader-*`, `--section-*`, `--navlink-*`, `--logo-*`) that `components/classes.css` reads. Override one on a scope to restyle a single component: `.pricing .al-card { --card-border: var(--border-strong) }`.

`tokens/design-tokens.json` mirrors all three layers (plus `dark`) in **W3C Design Tokens (DTCG)** format with references intact (`{semantic.color.border.hairline}`) and the CSS name in `$extensions`, for Style Dictionary, Tokens Studio or Figma variables. Regenerate it after editing the CSS with `node _dev/export-tokens.mjs` (no dependencies). The CSS is the source of truth.

## Visual foundations

### Colour
- **Ink `#000000`, paper `#FFFFFF`, canvas `#FAFAFA`** — taken from the sheet. Pages sit on the canvas; cards and controls are paper with a hairline; ink is text, primary fills and the dark ground.
- **Pure neutral ramp** (`--gray-50…950`, no cast): hairlines at 200 (`#E5E5E5`, the sheet's card border), control borders at 300, secondary text at 600, tertiary at 500.
- **No accent colour.** The brand is black and white for now. The `--accent*` and `--text-accent` aliases exist but resolve to ink and neutrals, so a colour can be added by editing one block in `tokens/colors.css` without touching components.
- **Semantic** (functional, not brand): green `#1F9D55`, amber `#F2A900`, red `#D92D20`, each with a `-fg` (darker, for text) and `-bg` (tint). They appear only in validation, status badges and toasts.
- **Dark mode**: pure black ground, cards at 950, borders at 800/700. Theme scope: `[data-theme="dark"]` on any ancestor. The mark and all `currentColor` elements flip automatically.
- No gradients anywhere; depth comes from 3D lighting, not CSS.

### Typography
- **Onest** (variable, weight axis 100–900, self-hosted in `fonts/`) for everything from display to caption (the closest Google Fonts match to the sheet: x-height, ascenders and word widths line up when set like the wordmark — see Caveats). Weight 600 is the display weight; 400 for body; 500 for labels and buttons; 900 and 700 only in the wordmark.
- **JetBrains Mono** (variable, 100–800) for eyebrows, indices, data, code and timestamps. Eyebrow = 12px / 500 / uppercase / 0.1em tracking / secondary colour, parts separated by `·`.
- Display sizes track tight (`-0.025em` to `-0.035em`, as on the sheet's title) and set solid (line-height 1.0–1.05). Body is 16/24. Long-form 18/30 at `--container-narrow` (720px).
- The ramp is fixed, not fluid: 11, 12, 14, 16, 18, 22, 28, 36, 48, 64, 88, 120 px. Drop two steps on mobile rather than scaling continuously.
- Hierarchy by size and space, not colour. Left-aligned, ragged right. Centred text only for a single short line inside a square element.
- `text-wrap: balance` on headings, `pretty` on paragraphs. Tabular numerals in data.

### Spacing & layout
- 4px base. Component padding uses 8/12/16/24; section rhythm uses 64/96/128.
- **12-column grid**, 24px gutters, container 1280px with 24px (mobile) / 48px (desktop) margins. Content often occupies columns 1–6 or 4–12 rather than all 12.
- Sections open with a 1px rule spanning the container and a mono index at the left (`03 · ABOUT`). This rule + index pattern is the `SectionHeader` component and the system's structural signature.
- Fixed elements: the top nav (64px) is sticky over the canvas with a hairline bottom; nothing else is fixed. No floating action buttons.

### Shape, borders, shadow
- **Radii from the sheet**: 8px controls, 12px cards (measured from the sheet's cards), 16px dialogs, 4px for checkboxes and inline code, pill for tags and badges. The full circle belongs to the mark, the loader and status dots.
- Structure is drawn with **1px hairlines** (`#E5E5E5`), not shadow or tint. Emphasis borders are 1px ink.
- **Shadows only on floating layers** (dialog, toast, tooltip, open select): `--shadow-md` / `--shadow-lg`, neutral, soft, offset downward. Cards in flow have no shadow.
- Cards: paper surface on the canvas, 1px hairline, 12px radius, 24px padding. A hovered interactive card changes its border to ink, not its elevation.
- Transparency and blur: only the sticky nav uses `backdrop-filter: blur(12px)` over an 82% canvas background. Overlays are 56% black. No frosted-glass cards.

### Imagery & 3D
- Photography: black & white or heavily desaturated; documentary, not stock. Full-bleed only in case studies; otherwise images sit inside a 12px-radius hairline frame.
- Illustration: none. Diagrams are drawn in hairlines, mono labels and dots.
- **3D is the ornament, and it is the mark**: three matte spheres one diameter apart on the diagonal, ink (paper on dark), lit softly, turning slowly about the diagonal axis with a gentle depth drift, reacting to the pointer with ≤6° of tilt. One 3D object per page at most. Never glossy, never coloured.

### Motion
- **Easings**: `--ease-standard cubic-bezier(.2,0,0,1)` for most things, `--ease-enter cubic-bezier(.16,1,.3,1)` for reveals, `--ease-exit cubic-bezier(.7,0,.84,0)` for dismissals. No bounce, no overshoot, no spring.
- **Durations**: 140ms colour/opacity, 220ms transforms, 360ms layout, 640ms page reveals, 1200ms scene changes (3D).
- **Reveals** travel the mark's diagonal: fade + 8px from bottom-left (`translate(-8px, 8px)` → 0), staggered 60ms per item, once, on scroll into view. Headings reveal as a whole.
- **Hover**: one step along the neutral ramp (ink fills → gray-800, ink text → gray-600, secondary nav text → ink, card hairline → ink). Arrows nudge 3px along their direction of travel (`--nudge`). Nav links grow a 5px dot at their left that slides in along the diagonal; it stays on the current page. **No underline animations**, no scale on hover, no shadows appearing. Prose links keep a static hairline underline.
- **Press**: `scale(.98)` + the active colour, 80ms. **Focus**: 2px ink outline (paper in dark mode), 2px offset, never removed.
- **Loaders**: the mark, animated — the three dots light in sequence from bottom-left to top-right on a 1.2s cycle (`Loader`). Same geometry as the logo, any size. No generic spinners, no skeleton shimmer; use flat gray-100 blocks.
- `prefers-reduced-motion` zeroes every duration, the reveal offset, the nudge and the 3D tilt via tokens; the loader pulses slowly instead of sequencing.

## Quality bar

The system was audited against the 119 UX guidelines in UI UX Pro Max; see `guidelines/ux-audit.md` for what was fixed (skip link, focus trap, 24px targets, `aria-describedby`, metric-matched font fallbacks, reduced-motion coverage, no-JS reveal gate, dark-mode contrast) and the four deliberate deviations. `dist/CHECKLIST.md` is the pre-delivery checklist for pages built with the system.

## Iconography

- **System: Lucide** (ISC licence), loaded from CDN by the `Icon` component (`https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js`). Geometric, single-weight strokes that sit well with Onest; stroke width is overridden to **1.5px**.
- Usage: `<Icon name="arrow-up-right" size={16} />` — Lucide kebab names; `size` 12/16/20/24/32 (tokens `--icon-xs…xl`); colour inherits `currentColor`. Pair with text at an 8px gap.
- Preferred vocabulary: `arrow-up-right` (the brand arrow — it follows the mark's diagonal; use it for links and cards), `arrow-right` (forward in a flow), `arrow-left`, `plus`, `x`, `check`, `chevron-down`, `menu`, `search`, `mail`, `copy`, `sun`/`moon` (theme), `circle` and `circle-dot` (status).
- No icon font, no PNG icons, no emoji, no unicode glyphs as icons.
- The mark is never used as a decorative icon inside UI; it appears in the lockup, as the favicon, as the loader, and large in the hero.
- Substitution note: no icon set was provided; Lucide is a placeholder choice. Swap by replacing the `Icon` component's source.

## Logo usage

**Naming.** Every file is suffixed with the ground it is made for: `-light` = black ink for light grounds, `-dark` = white ink for dark grounds. Same geometry in both.

`assets/logo/` — the export set:
- `mark-{light,dark}.svg`, `mark-{light,dark}-{64,256,1024}.png` — the mark in its 4×4 frame, transparent.
- `mark-{light,dark}-tile.svg`, `mark-{light,dark}-tile-1024.png` — the mark on a solid square ground.
- `lockup-{light,dark}.png`, `lockup-{light,dark}-2x.png` — the lockup, transparent, keyed from the brand sheet. The authoritative rendering of the wordmark.
- `lockup-{light,dark}-1600x900.png`, `mark-{light,dark}-1600x900.png` — on solid grounds.
- `favicon-{light,dark}-{16,32,48}.png`, `favicon-adaptive.svg` (switches with the OS colour scheme), `apple-touch-icon.png` (180px, opaque white tile, because iOS fills transparency with black).
- `assets/brand-sheet-1a.png` — the source sheet.

**Which file where.**
- Interfaces built with this system: the `Logo` / `LogoMark` components. They draw in `currentColor`, so they follow `[data-theme]` without swapping files.
- Browser tab: `favicon-light-32.png` then `favicon-adaptive.svg`, plus `apple-touch-icon.png` (see `ui_kits/website/index.html`).
- Avatars, app icons, social profiles: `mark-{light,dark}-tile-1024.png`.
- Link previews (`og:image`), slide title cards, video end cards: `lockup-{light,dark}-1600x900.png`; the `mark-…-1600x900` version when the name is already on screen.
- Static documents where the reader's theme decides (email signatures, GitHub READMEs, docs): a `<picture>` that swaps on `prefers-color-scheme`:
  ```html
  <picture>
    <source srcset="lockup-dark-2x.png" media="(prefers-color-scheme: dark)">
    <img src="lockup-light-2x.png" width="305" height="68" alt="Alined Labs">
  </picture>
  ```
- Print and anything vector: `mark-light.svg` (`mark-dark.svg` on dark stock).

**Construction.** Clear space is half a dot on every side (the frame), plus at least that again from other elements. There is no minimum size: the SVG mark stays exact at 16px. The lockup, measured from the sheet: mark frame *F*; wordmark at 0.73*F*, "alined" 900 and "labs" 700, lowercase, +0.01em tracking, a tight word space (−0.1em); 0.31*F* between frame and text; mark centred on the line. The `Logo` component reproduces these values in live Onest.

## Intentional additions
- `Icon` — a thin wrapper around Lucide so icons are a prop, not pasted SVG.
- `Logo` / `LogoMark` — the lockup must be a component so the mark/wordmark proportions stay consistent; `LogoMark` exposes the SVG alone.
- `Loader` — the only loading indicator; it is the mark animated, so loading states carry the brand.
- `SectionHeader` — the rule + mono index + title device; the site's structural signature ships as a component rather than being re-drawn per page.

## Caveats
- **Typeface is a best match, not confirmed.** Overlaid on the sheet, **Onest** at 900/700 matches the wordmark's x-height, ascenders, word widths and spacing, but the sheet's typeface has small flags on the tops of l, i, d and b that Onest lacks. The keyed lockup PNGs stay authoritative until the family is confirmed. If the real family differs, change `--font-sans` in `tokens/typography.css` and the `@font-face` rules in `tokens/fonts.css`; nothing else references the name.
- The mark SVGs were reconstructed from the sheet's measured geometry (three circles, centres one diameter apart, 45°); the match is exact to the pixel at 2880px, but a vector master from the designer should replace them if one exists.
- Copy, projects, prices and "Madrid" in the UI kit and template are placeholders written to demonstrate tone.

## Using this system from a coding assistant

This folder is an Agent Skill (`SKILL.md` at the root), and `DESIGN.md` is the same system in the [Stitch DESIGN.md format](https://stitch.withgoogle.com/docs/design-md/overview/) — the plain-markdown file design agents and Google Stitch read. For a quick start, copying `DESIGN.md` alone into a project root is enough; the full folder adds the CSS, components and assets. Copy or symlink it so the assistant can read it:

- **Claude Code**: `.claude/skills/alined-labs-design/` in the project (or `~/.claude/skills/` for every project). Invoke with `/alined-labs-design` or just ask for UI work.
- **Codex CLI and other agents**: `.agents/skills/alined-labs-design/`; or add one line to `AGENTS.md`: "Read .agents/skills/alined-labs-design/readme.md before any UI work."
- The vanilla build the project actually links is `dist/`; the assistant should edit tokens in `tokens/` and rebuild, never hard-code hex values (see `dist/CHECKLIST.md`).
- If UI UX Pro Max is installed alongside, tell it the design system is fixed: "Use the Alined Labs skill for all visual decisions; do not generate a new design system."

## Styles: Alined and Plain

Two styles share every token, component and rule. **Alined** is the default. **Plain** is opt-in: set `data-style="plain"` on `<html>` or on any ancestor. It works with both themes and applies Taste Skill's bans to this system:

- Mono eyebrows and indices become sentence-case Onest labels (14px/500). Section index numbers are hidden; the label stays.
- Hairline rules and 1px card borders give way to tone and space. The page ground is pure white (black in dark mode), cards are `--surface-tone` (#F5F5F5 / #171717), and interactive cards darken one step on hover instead of turning their border black. Form controls keep their 1px borders, because an input needs a visible boundary.
- Every 4–16px radius becomes square. Pills (badges, tags, switches) and circles (the mark, dots, radios) stay.
- Pages drop the live availability badge and the local-time and `·` metadata lines. In the kit this is done with page-level classes (`.hero__badge`, `.hero__meta`, `.footer__time`), and card lines switch from `2025 · Fintech` to `Fintech, 2025`.

Files: `tokens/plain.css` (token overrides) and `components/plain.css` (class overrides). Both load after the default layers. The "plain" group in `design-tokens.json` lists the overrides.

## Working with Taste Skill

[Taste Skill](https://github.com/leonxlnx/taste-skill) (`design-taste-frontend`) is a process skill, not a brand. It reads the brief, lists what only this client has, writes the page as an argument, finds one idea in the subject, writes the copy deck, deals a composition from a library of studied sites, then measures the page in a real browser and critiques the screenshots. Its house style bans, by its author's own taste, several devices this system is built on, so the two need a stated precedence.

**Precedence: Alined Labs decides how things look; Taste Skill may decide how a page is argued, written and checked.**
- On a page set to `data-style="plain"` its inspector passes the rules in the table below without exceptions. On an Alined page, keep the devices and allow the rules.
- Run its draw with `--keep palette,type` so it deals composition only, and map our tokens onto its roles. Our components and the section device stay as they are.
- Use its run for the inventory, the argument, the idea and the copy deck (its steps 1, 2, 4, 5), and its gate and critique (steps 7, 8).
- When its inspector fails one of the devices below, keep the device, pass `--allow <rule>` with the rule id the inspector prints, and say so in the report, as its own "existing brand" case prescribes.

| Taste Skill rule | Alined Labs device it would remove | Resolution |
|---|---|---|
| No monospace outside code | JetBrains Mono eyebrows, indices, meta lines, data | Keep, allow |
| No index numbering | The section device (`02 · WORK`) | Keep, allow |
| No thin rules or 1px boxes | Hairline cards, section rules, the services grid, the facts list | Keep, allow |
| No eyebrows; no tiny tracked capitals | Card eyebrows (`2025 · Fintech`), section indices | Keep, allow |
| No agency micro-meta (local time, `·` strings) | The hero and footer metadata line, the `·` separator | Keep, allow |
| No pill badge or status dot above the hero | The availability badge | Keep, allow |
| Glass nav, warned at two or more | One blurred sticky bar | Within its limit |
| One medium radius everywhere (a listed tell, no rule) | 8px controls, 12px cards | Keep |

**Adopted from it**, because they don't conflict with the brand: headlines two lines or fewer at every width, one `h1` and a heading on every section, a first screen that says what this is, equal margins and no blank stretches, large statements capped at 36px and about 25 words, no invented proof, its list of banned copy words, and checking the production build. They are in `dist/CHECKLIST.md` under "Composition and content" and in `DESIGN.md`.

One line for `AGENTS.md` / `CLAUDE.md` when both skills are installed: "When Taste Skill and the Alined Labs skill disagree on a visual device, Alined Labs wins; Taste Skill's process, headline-length, frame and content-honesty checks still apply."

## Index

Root
- `readme.md` — this guide. `SKILL.md` — agent skill wrapper. `DESIGN.md` — the system as a Stitch-format DESIGN.md (YAML tokens + prose; also in `dist/`). `thumbnail.html` — project tile.
- `styles.css` — the only stylesheet consumers link; imports everything below.
- `tokens/` — `fonts.css` (`@font-face` for the self-hosted variable fonts + metric-matched fallbacks), `primitives.css` (layer 1), `semantic.css` (layer 2, with `[data-theme="dark"]`), `components.css` (layer 3), `plain.css` (Plain style token overrides), `base.css` (reset, headings, links, utilities: `.al-container`, `.al-grid`, `.al-cluster`, `.al-prose`, `.al-eyebrow`, `.al-panel`, `.al-skip`, `.al-visually-hidden`, `.al-token`, `.al-reveal`, `.al-tilt`), `design-tokens.json` (DTCG export; the exporter is `_dev/export-tokens.mjs`).
- `tokens.json` — the tokens as the Design System page edits them (colour themes, type styles, spacing, radius, shadow and the smaller scales); `tokens.css` is compiled from it. `components/bundle.js` — the compiled React components (`window.AlinedLabsDesignSystem_4fe447`); `components/bundle.css` — the base layer, class layer, Plain style and the declarations `tokens.json` cannot hold. Component previews load `tokens.css` and `bundle.css`; the pages under `guidelines/`, `ui_kits/` and `dist/` still load `styles.css`.
- `fonts/` — Onest and JetBrains Mono variable woff2 (Latin, Latin Extended) with their OFL licences.
- `components/classes.css` — class layer used by the React components and the vanilla build (`.al-btn`, `.al-card`, …); every value is a component token. `components/plain.css` — the Plain style's class overrides.
- `assets/` — `logo/` export set (light + dark: mark, tiles, lockups, covers, favicons, apple-touch icon) and the source brand sheet (see Logo usage).
- `guidelines/` — 26 specimen cards: Brand (mark, lockup, construction & misuse, sizes, files), Tokens (three layers, component tokens), Colors (core, neutrals, semantic, dark), Type (fonts, display, body, mono, scale), Spacing (tokens, grid, section device), Shape (radius, borders & shadows), Motion (easing, durations, interaction, loader, 3D tilt) — plus `ux-audit.md`.
- `dist/` — vanilla CSS build for projects without React: `alined-labs.css` (everything), `alined-labs.tokens.css`, `design-tokens.json`, optional `alined-labs.js`, `CHECKLIST.md`, fonts, logo set, and a markup reference (`index.html`, `README.md`). Rebuild it after token or component-class changes.
- `_dev/ds-dev-loader.js` — dev-only: builds the component namespace from sources when `components/bundle.js` is not compiled yet. `_dev/export-tokens.mjs` — regenerates `design-tokens.json` from the token CSS.

Components (source `components/<group>/<Name>.jsx`; types `components/<Name>/<Name>.d.ts`; guidelines `components/<Name>/README.md`; live preview `components/<Name>/preview.html`)
- actions — `Button`, `IconButton`
- forms — `Input`, `Select`, `Checkbox`, `Radio`, `Switch`
- surfaces — `Card`, `Badge`, `Tag`
- navigation — `Tabs`, `SectionHeader`
- feedback — `Dialog`, `Toast` (+ `ToastRegion`), `Tooltip`, `Loader`
- brand — `Logo`, `LogoMark`
- icons — `Icon` (Lucide wrapper)

UI kits
- `ui_kits/website/` — the studio website: Home (3D hero), Work, Case study, Services, About, Contact. See its `README.md`.

Templates
- `templates/proposal/Proposal.dc.html` — one-page project proposal (Design Component, usable from the template picker).
