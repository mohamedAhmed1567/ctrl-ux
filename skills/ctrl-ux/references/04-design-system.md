# Phase 4 · Design system

**Say to the user:** "Now the building blocks: a small set of colors, sizes and components, each with every state it can be in. This is what makes the app feel consistent instead of hand-painted screen by screen."

If the project already has a design system (Tailwind theme, CSS variables, a component library, a Figma library), **audit and extend it** rather than replacing it. Fill missing states and dark mode; keep the names.

## 1. Direction (3 lines, before any value)

Derive from `01-discover.md`, never from what's trendy:

- **Character:** 2–3 concrete words (e.g. "quick, sporty, trustworthy"). Banned as character words: clean, modern, sleek, minimal, premium. They describe every template.
- **World:** the physical place/material of the product (a floodlit pitch at night, turf green, chalk lines, scoreboard numerals). This drives the neutrals' tint, the accent and any illustration.
- **Signature:** the one memorable thing (e.g. the slot grid reads like a match schedule). Everything else stays quiet.

## 2. Tokens

Two layers. **Primitives** are raw values (`--green-600: #1f7a4d`). **Semantic** tokens say what a value is for (`--color-action`), and components only ever use semantic tokens. Dark mode swaps semantic values; it never inverts primitives blindly.

### Color (light + dark)

Minimum semantic set:

| Token | Purpose |
|---|---|
| `bg`, `bg-subtle`, `surface`, `surface-raised` | page, sections, cards, sheets/menus |
| `text`, `text-muted`, `text-on-action` | body, secondary, on filled buttons |
| `border`, `border-strong` | dividers, input outlines (≥3:1 for inputs) |
| `action`, `action-hover`, `action-pressed` | primary interactive color |
| `focus` | focus ring (≥3:1 against both bg and the component) |
| `success`, `warning`, `danger`, `info` + `*-subtle` bg + `on-*` text | status |
| `disabled-bg`, `disabled-text` | disabled controls |

Rules:
- **Neutrals are tinted** toward the world (a hint of green/blue/warm), never pure `#000`/`#fff` gray ramps by default. Dark mode background is a dark tinted neutral (e.g. `#0f1512`), not `#000`, and raised surfaces get *lighter* in dark mode, not shadowed.
- **One accent** carries interaction. Status colors are for status only, never decoration.
- **Contrast is checked now, not later:** text ≥ 4.5:1 (≥ 3:1 for ≥ 24px or ≥ 18.66px bold), UI boundaries and icons ≥ 3:1, in **both** modes. Write the ratio next to each text/background pair in the token file.
- Dark mode is not "same but dark": saturated accents usually need a lighter step to pass contrast and to avoid vibrating on dark backgrounds.

### Spacing

A 4-based scale: `0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80`. Use fewer values than you think. Related things are closer than unrelated ones (proximity is the cheapest grouping tool). Mobile screen side padding is 16 or 20, chosen once.

### Type scale

- One or two families. Pick by the character words (Arabic: see `07-arabic-rtl.md`). Not the default you'd use for any project.
- Mobile scale example: `12 / 14 / 16 / 18 / 22 / 28 / 34` with line heights set per step (Latin body 1.5, headings 1.2–1.3; Arabic body 1.7, headings 1.4).
- Body ≥ 16px on mobile (Arabic: 16–17). Nothing interactive below 14px.
- Weights: two or three (e.g. 400, 500/600, 700). Hierarchy comes from size + weight + color, not from ALL CAPS or tracking.
- Numbers that line up (prices, times, scores) use `font-variant-numeric: tabular-nums`.

### Also define

Radius (2–3 values, chosen by hierarchy: small controls tighter, sheets larger, not one radius on everything), elevation (2–3 levels; in dark mode prefer surface lightness over shadow), motion (durations 120/200/320 ms, one standard easing, `prefers-reduced-motion` fallback), z-index layers, breakpoints (web).

## 3. Components with all states

List only the components the screens need (from the wireframes). For each, specify every applicable state:

| State | Notes |
|---|---|
| default | |
| hover | web/pointer only; never the only way to discover something |
| pressed / active | visible on touch (mobile has no hover) |
| focus-visible | ring ≥ 2px, `focus` token, offset; never removed |
| disabled | lower contrast is allowed but it must still be readable; explain *why* disabled nearby if not obvious |
| loading | spinner or progress inside, keeps width, blocks double submit |
| error / invalid | message text below, not color alone; `aria-invalid` |
| selected / checked | not color alone (check, weight, border) |
| empty | for lists, inputs with nothing yet |
| skeleton | for content containers |

Typical set for an app: Button (primary, secondary, ghost, destructive; sm/md/lg; icon-only), Text field (label, helper, error, prefix/suffix, ltr input in RTL), Select/chips, Segmented control, Card/list item, Bottom sheet, Dialog, Toast/snackbar, Banner (offline, error), Tabs, Bottom nav, Top app bar, Empty state block, Skeleton, Badge/status, Stepper, Date/slot picker.

Every component: min touch target 44×44 (even if the visible part is smaller), uses only semantic tokens, uses logical properties (`padding-inline-start`, not `padding-left`).

## 4. Deliverables

- `ux/04-tokens.css`: `:root { … }` + `[data-theme="dark"] { … }` (and/or `@media (prefers-color-scheme: dark)`), contrast ratios in comments.
- If the stack is Tailwind v4: map semantic tokens in `@theme` (`--color-action: var(--action)`), so classes read `bg-action text-on-action`. Tailwind v3: extend `theme.colors` with `var(--…)`.
- If Figma is involved: `ux/tokens.json` (W3C design tokens format: `{ "color": { "action": { "$type": "color", "$value": "#1f7a4d" } } }`) with light/dark modes, so the same values become Figma variables in Phase 9.
- A **component sheet** (`ux/05-states.html` section or a route `/design-system`): every component × every state rendered, in light and dark. This is what the user sees as "the design system".

## Gate 4 checklist

- [ ] Direction written (character, world, signature) and traceable to Discover
- [ ] Semantic color tokens for light **and** dark; no raw hex used in components
- [ ] Every text/bg pair ≥ 4.5:1 (large ≥ 3:1), UI/icon/border ≥ 3:1, in both modes: ratios written down
- [ ] Spacing scale, type scale (with line heights), radius, elevation and motion tokens defined
- [ ] Every component used by the wireframes exists with all its applicable states, incl. focus-visible, disabled, loading, error
- [ ] Touch targets ≥ 44×44; logical properties used
- [ ] Component sheet rendered in light and dark
