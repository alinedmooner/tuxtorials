# @tuxtorials/ui

The tuxtorials design system: the Alined Labs Design System ported to the monorepo.

- `src/styles/index.css` is the only stylesheet apps import (`import '@tuxtorials/ui/styles.css'`). It cascades fonts → primitives → semantic → component tokens → Plain tokens → base → classes → Plain classes.
- `src/styles/tokens/` is the source of truth for every visual value. App CSS uses semantic tokens (`--bg`, `--text-body`, `--border-hairline`…) and never raw hex values.
- `assets/logo/` holds the **tuxtorials** mark (a penguin whose beak is a prompt chevron): light and dark SVG, PNG exports, adaptive favicon and Apple touch icon. The Alined Labs mark is not used by this product.
- Fonts (Onest, JetBrains Mono) are self-hosted under the SIL Open Font License; the licences sit next to the files.

Guidelines for agents and designers: `.agents/skills/alined-labs-design/`.
