# Phase 7a · Accessibility (WCAG 2.2 AA)

**Say to the user:** "Now I'm making sure everyone can use it: readable contrast, buttons big enough for thumbs, and full keyboard and screen-reader support. This also makes it nicer for everyone else."

Run the checker first; it catches the measurable problems. Then do the checks it can't.

```bash
node <skill-dir>/scripts/ux-check.mjs <page> --mobile [--rtl] --json ux/check.json
```

## Measurable (the checker reports these)

| Rule | Threshold |
|---|---|
| Text contrast | ≥ 4.5:1; large text (≥ 24px, or ≥ 18.66px bold) ≥ 3:1 (WCAG 1.4.3) |
| Non-text contrast | input borders, focus rings, icons that carry meaning, chart lines ≥ 3:1 (1.4.11) |
| Touch target | ≥ 44×44 CSS px for this skill (stricter than WCAG 2.5.8's 24px, matching Apple/Material guidance); inline text links in a paragraph are exempt |
| Focus visible | every focusable element shows a visible focus indicator (2.4.7); not hidden behind sticky bars (2.4.11) |
| Reflow | no horizontal scroll at 320 CSS px wide (1.4.10) |
| Language & direction | `<html lang>` set; `dir="rtl"` for RTL |

Do **both** themes: run the checker once in light and once in dark (`--theme dark` sets `data-theme="dark"` and emulates `prefers-color-scheme: dark`).

## Manual checks

**Keyboard (web, and mobile with external keyboard)**
- Tab through each screen: order follows visual order (in RTL, right to left), nothing is skipped, nothing traps focus except open dialogs, and Esc closes dialogs/sheets and returns focus to the trigger.
- Every action reachable without a pointer; custom controls (chips, slot grid, segmented control) support arrow keys if they're a group.

**Screen reader semantics**
- Real elements: `<button>` for actions, `<a>` for navigation, `<label for>` for inputs, headings in order (one `h1` per screen).
- Icon-only buttons have `aria-label` in the UI language («رجوع», «فلترة»).
- State is exposed: `aria-pressed`/`aria-selected`/`aria-checked`, `aria-invalid` + `aria-describedby` for field errors, `aria-busy` on loading regions.
- Dynamic messages (toasts, inline errors, "slot taken") announced via `role="status"` (polite) or `role="alert"` (urgent).
- Decorative images `alt=""`; meaningful images have alt describing their purpose.

**Not color alone**
- Selected slots, errors, availability, required fields: each has a non-color cue (icon, text, weight, border, pattern).

**Motion and time**
- `prefers-reduced-motion` respected; nothing flashes > 3 times per second.
- Time limits (a held slot for 10 minutes) are visible, announced, and extendable or generous.

**Text and zoom**
- Works at 200% text size: no clipped text, containers grow; no fixed heights on text containers.
- Line length ≤ ~75 characters on web.

**Forms**
- Visible labels (not placeholder-only), helpful `autocomplete`, correct `inputmode`, error messages that say how to fix, no data loss on error.

## Gate 7a checklist

- [ ] Checker run in light and dark; zero blocking items, or each waived in writing with a reason
- [ ] Text contrast ≥ 4.5:1 (large ≥ 3:1), non-text ≥ 3:1, both themes
- [ ] All targets ≥ 44×44 (inline links exempt)
- [ ] Visible focus on every focusable element; logical tab order; Esc closes overlays
- [ ] Icon-only controls labeled; errors and dynamic updates announced
- [ ] No information by color alone
- [ ] Reduced motion respected; 200% text works; no horizontal scroll at 320px
