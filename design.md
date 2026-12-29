# Design: MemesVault

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial
- Shape of the first page: Overprint Poster Sequence (Grid theme, deal 1/3, draw 15d2e8)
- Theme: Grid (white poster stock, deep blue-black ink, Radio Canada Big 700 over Radio Canada, flat fields of ultramarine and one Swiss red mark, zero radius, no shadows)
- Axes: light/grotesk-sans/cool · posture: full-palette

## Tokens
`src/app/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(97.5% 0.005 90);
  --color-paper-2: oklch(94.2% 0.006 90);
  --color-paper-3: oklch(90.5% 0.008 90);
  --color-ink: oklch(19% 0.022 266);
  --color-ink-2: oklch(31% 0.02 266);
  --color-muted: oklch(47% 0.016 266);
  --color-rule: oklch(87.5% 0.008 90);
  --color-accent: oklch(44% 0.2 266);
  --color-accent-ink: oklch(97.5% 0.005 90);
  --color-focus: oklch(46% 0.2 266);
  --color-field: oklch(44% 0.2 266);
  --color-field-ink: oklch(97.5% 0.005 90);
  --color-mark: oklch(53% 0.215 29);
  --color-mark-ink: oklch(97.5% 0.005 90);
  --font-display: "Radio Canada Big", ui-sans-serif, system-ui, sans-serif;
  --font-body: "Radio Canada", ui-sans-serif, system-ui, sans-serif;
  --font-outlier: var(--font-display);
  --radius-card: 0px;
  --radius-pill: 0px;
  --rule-hair: 1px;
  --shadow-card: none;
}
```
Dark mode re-derives the paper, ink, field and mark tokens under `[data-mode="dark"]` and `@media (prefers-color-scheme: dark)` in `src/app/tokens.css`.

## Controls
- Primary: `--color-ink` fill with `--color-paper` ink · `0px` radius · `52px` min-height
- Secondary: typographic text with a `1px` underline (`text-underline-offset: 0.32em`) that turns `--color-mark` on hover
- Inputs: transparent surface with a `1px` bottom hairline (`--color-muted`) and `0px` radius

## Motion
- Character: brisk state only (`--dur-short` on `--ease-out`), zero scroll reveals, interactive 3D card deck in hero; under reduced motion all 3D motion and transitions collapse.

## Exports
`src/app/tokens.css` and `src/app/base.css` in this project.
