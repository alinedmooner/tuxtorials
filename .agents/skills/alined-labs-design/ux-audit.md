# UX audit · Alined Labs against the UI UX Pro Max guidelines

Source: `ux-guidelines.csv` (119 rules) from [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), audited 27 Oct 2026 against the token layer, `components/classes.css`, the React primitives, the website kit and the vanilla build. Rules for native mobile, visionOS, AI chat, search, onboarding, data entry, performance tooling and sustainability (4, 22–27, 46–53, 63, 88–98, 105–107) do not apply to a CSS design system and are not listed.

## Fixed in this pass

| # | Rule | What was wrong | Fix |
|---|------|----------------|-----|
| 1 | Smooth scroll | Anchor links jumped | `html{scroll-behavior:smooth}`, `auto` under reduced motion |
| 2, 100 | Sticky nav obscures anchor targets and focus | No scroll padding | `html{scroll-padding-top:calc(var(--nav-h) + 16px)}` |
| 9, 12 | Reduced motion; infinite animation | Live badge dot pulsed forever, even with reduced motion | Animation removed under `prefers-reduced-motion`; loader pulses slowly instead of sequencing |
| 9, 99, 112 | Content hidden without JS | `.al-reveal` started at `opacity:0` for everyone | Reveal styles apply only under `html.al-js` (set by the JS, or inline in `<head>`); reduced motion shows content immediately |
| 20 | Viewport units | Hero and dialog used `100vh` | `dvh` with a `vh` fallback |
| 21, 73 | Line length | No prose cap utility | `--measure: 65ch` token, `.al-prose` |
| 25 | Tap delay | — | `touch-action:manipulation` on buttons, links, labels, tabs, tags, cards |
| 28 | Focus inside modals | React Dialog did not trap Tab or restore focus | Tab cycles inside the dialog; focus moves to the first control and returns to the opener on close; `aria-labelledby`/`aria-describedby` wired |
| 36, 76 | Contrast | Dark-theme tertiary text (gray-500 on gray-950) was 4.4:1; toast icons in dark mode (bright hue on white) were 2.2:1 | Dark secondary → gray-300, tertiary → gray-400 (8.1:1); toast status colours use the 700 hues on the white inverse surface |
| 40 | Accessible names | Tag remove button said only "Remove" | "Remove {value}" |
| 45 | Skip link | None | `.al-skip` utility; first element in `<body>` in the kit and the reference page; `<main id="main" tabindex="-1">` |
| 50, 75 | Font loading | Fallback fonts had different metrics, so text shifted on swap | Metric-matched `Onest Fallback` (Arial, size-adjust 104.67%) and `JetBrains Mono Fallback` (Courier New) in the font stacks |
| 55, 44 | Error placement | Help and error text were not linked to the field | `Input` sets `aria-describedby`; markup examples updated |
| 104 | Target size | Tag × was 18px; nav links were 22px tall | `--target-min: 24px`; tag remove 24×24, nav links and toast actions ≥ 24px |
| 111 | Long tokens | Nothing prevented horizontal overflow | `body{overflow-wrap:break-word}`, `.al-token` utility |
| 115 | Chip reflow | No wrapping container convention | `.al-cluster` (flex-wrap, 8px gap) |
| 116 | Compact label overflow | Badge/tag text could overflow the pill | `.al-badge__label`, `.al-tag__label` keep one line and truncate; pass `title` for the full value |
| 84 | Tooltip overflow | `white-space:nowrap` on tooltips | `width:max-content; max-width:280px`, wraps |

## Already passing

3 active nav state (dot + `aria-current`) · 5 deep links (hash routes) · 7 one or two animated elements per view · 8, 14 motion tokens, easing by purpose · 10, 32, 78 loading states (`Loader`, `aria-busy`, disabled while busy) · 11 no hover-only actions · 13 only transform/opacity animate · 15, 18 z-index scale · 19 media has an aspect ratio · 29–31 hover, press and disabled states · 33, 34, 61 error and success feedback (toasts) · 35 confirmation dialog before send · 37 colour never alone · 38 `alt` on images (decorative marks `alt=""`/`aria-hidden`) · 39 heading hierarchy · 41 keyboard: tabs with arrow keys, native dialog, visible focus · 42 semantic HTML (`nav`, `main`, `section`, `dialog`) · 43, 54 labels with `for` · 56–58 input types, autocomplete · 60 n/a (no passwords) · 62 inputs have borders · 64–71 responsive: fluid grid, wrapping rows, 16px body, viewport meta, tabs scroll instead of overflowing · 72, 74, 77 line height, fixed scale, heading contrast · 79 empty state copy · 80 error toasts carry a retry action · 82, 83 toasts auto-dismiss (errors persist) · 85–87 realistic content · 102 focus indicator 2px with ≥ 3:1 · 108 the 3D hero pauses off-screen and under reduced motion · 109 inline errors plus `role="alert"` · 110 `text-wrap:balance` as enhancement · 113 action labels never truncate · 114, 117 badges are static spans, filter tags are `<button aria-pressed>` · 118 live region only where a count changes · 119 state is set directly, not from `transitionend`.

## Deliberate deviations

- **59 Required indicators.** The system marks *optional* fields ("Optional" in the label) and treats required as the default, instead of starring required fields. Fewer marks, same information; documented in the Input prompt.
- **64 Mobile first.** Media queries are written desktop-first (`max-width`). The rendered result is identical at every breakpoint; rewriting them is churn without a user-facing change.
- **12, 108 Continuous motion in the hero.** The three-sphere hero turns continuously. It is the one permitted ornament per page, pauses when off-screen and stops under reduced motion. Add a pause control if it ever carries content.
- **16 overflow hidden on cards.** Needed for media corners; padding (≥ 12px) keeps focus outlines of inner controls inside the clip.

## Where the rules live

Tokens: `tokens/semantic.css` (`--target-min`, `--measure`, focus, motion) · Base: `tokens/base.css` (scroll, skip link, reveal gate, utilities) · Classes: `components/classes.css` · Vanilla build: `dist/` with `CHECKLIST.md`.
