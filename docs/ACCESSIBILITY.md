# Accessibility Report — WCAG 2.2 AA target

Accessibility is a design input here, not an audit afterthought. This report
covers what Milestone 1 implements and how to keep it true.

## Implemented

### Structure & navigation
- Semantic landmarks: `<aside aria-label="Primary">`, `<main id="main">`,
  labelled `<nav>` regions; one `<h1>` per page with a logical heading tree.
- **Skip link** ("Skip to content") as the first focusable element.
- Full keyboard support: global search opens with **⌘K / Ctrl-K**, closes with
  Escape; filter chips, toggles and heatmap cells are real `<button>`s;
  dropdowns close on outside click and Escape.
- Visible focus: a global 2px `:focus-visible` ring (brand blue, 2px offset).

### Screen readers
- Progress rings expose `role="meter"` with value/min/max; mission and level
  bars are `role="progressbar"`.
- The adherence heatmap gives every day cell an explicit
  `aria-label` ("5 Jul 2026: 100% of doses taken") plus a hover/focus echo in
  an `aria-live="polite"` region.
- The assistant conversation is `role="log"` with `aria-live="polite"`;
  the thinking indicator has a text alternative.
- Language switcher and metric pickers use proper `listbox`/`radiogroup`/
  `tablist` semantics with `aria-selected`/`aria-checked`/`aria-pressed`.
- Decorative icons are `aria-hidden`; informative images (emergency QR) have
  real alt text. Toggle switches use `role="switch"` + `aria-checked`.

### Color & charts
- Body text ≥ 4.5:1 on all surfaces (ink scale #10202e / #4b5d6d on white).
- The chart palette is **CVD-validated** (validator: worst adjacent ΔE 24.2,
  protan) and series identity never relies on color alone — every chart pairs
  the mark with a direct text label of the value, and lab flags pair color
  with text badges ("High", "Normal").
- Status colors ship with icon + label, never color alone (allergy severity,
  refill urgency, insight tiers).

### Motion & preferences
- `prefers-reduced-motion: reduce` collapses all animations/transitions to
  ~0ms globally (entrances, rings, shimmer, hover lifts).
- Layout is fully responsive from 320px (bottom tab bar) to ultra-wide
  (max-width container); text scales with browser zoom to 200% without loss.
- `<html lang>` and `dir` update with the active locale; the i18n layer is
  RTL-ready.

## Known gaps (tracked for Milestone 2)

| Gap | Plan |
|---|---|
| Chart data as tables | Add a "view as table" toggle per chart (the lab panel already renders as a real `<table>`) |
| Recharts SVG semantics | Add `role="img"` + summary `aria-label` per chart |
| High-contrast theme | Dedicated forced-colors/high-contrast token set |
| Voice navigation | Landmark + command audit once telemedicine ships |

## How to keep it accessible

Every PR checklist: keyboard-only pass, screen-reader pass on new components,
`npm run lint` (jsx-a11y via Next defaults), and never encode meaning in color
without a paired text/icon channel.
