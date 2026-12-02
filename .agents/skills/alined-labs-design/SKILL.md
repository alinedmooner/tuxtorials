---
name: alined-labs-design
description: Visual language for tuxtorials (Alined Labs Design System). Read before any UI work: tokens, typography, components, motion, voice and the pre-delivery checklist.
user-invocable: true
---

# Alined Labs Design System in tuxtorials

tuxtorials uses the Alined Labs Design System as its only visual source of truth.

1. Read `DESIGN.md` first (compact, agent-oriented summary), then `readme.md` for the reasoning and full rules.
2. The implementation lives in `packages/ui`:
   - `packages/ui/src/styles/tokens/` holds the three token layers (primitives → semantic → components). Pages and app CSS use **semantic** tokens; never write a raw hex value.
   - `packages/ui/src/styles/classes.css` holds the `.al-*` component classes.
   - `packages/ui/src/components/` holds the typed React ports of every component.
3. Styling is **pure CSS** (global design-system layers plus CSS Modules for app-specific pieces). No Tailwind, no CSS-in-JS.
4. Before delivering a page, go through `CHECKLIST.md`.

Adaptations for tuxtorials:

- Icons come from `lucide-react` (same Lucide set, 1.5px stroke) instead of the CDN script, so they render on the server and respect the CSP.
- Interface copy is in Spanish (and English through i18n). The voice rules still apply: sentence case, full stops, no exclamation marks, no emoji, no superlatives, `·` as separator.
- **tuxtorials has its own mark.** Never use the Alined Labs mark (three dots on a diagonal) or its lockup files. The tuxtorials mark is an abstract penguin (tux) whose beak is a prompt chevron `>`; it lives in `packages/ui/src/components/Logo.tsx` (`LogoMark`) and `packages/ui/assets/logo/`. Same rules as the system's mark: flat, monochrome, `currentColor`, 4×4 frame, never rotated, outlined or tinted.
- The loader is a prompt `>_` with a blinking cursor (the same chevron), not the three-dot sequence.
- The product name is written lowercase, `tuxtorials` (`tux` 900 + `torials` 700), next to the `LogoMark`.
