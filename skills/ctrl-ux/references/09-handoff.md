# Phase 9 · Handoff (code and/or Figma, same rules)

**Say to the user:** "Last step: packaging the design so it can be built (or opened in Figma) exactly as designed: same colors, sizes, components and states."

One source of truth: the tokens from Phase 4. Code and Figma both consume the same names and values, so they can't drift.

```
ux/tokens.json  ──►  ux/04-tokens.css / Tailwind @theme   (code)
                └──►  Figma variables: Primitives + Semantic (Light/Dark modes)   (Figma)
```

## A. Code

**Stack:** use the project's stack if one exists. Otherwise **React + Vite + Tailwind** (`npm create vite@latest <name> -- --template react-ts`, then Tailwind v4 via `@tailwindcss/vite`).

Structure:
```
src/
  styles/tokens.css        ← from ux/04-tokens.css (light + dark)
  styles/index.css         ← @import "tailwindcss"; @theme mapping to semantic tokens
  components/              ← one file per component, every state reachable via props
  screens/                 ← one file per screen; accepts a `state` prop (loading|empty|error|success|offline)
  data/fixtures.ts         ← the realistic data from Phase 5 (incl. stress cases)
  states.tsx               ← the states gallery (data-screen / data-state contract)
  i18n/ar.ts, en.ts        ← strings (bilingual) — no hard-coded copy in components
```
- Read `?state=` / `?theme=dark` / `?lang=en` from the URL so any state is demoable.
- Phone-sized prototype: center a 390×844 frame on desktop; full-bleed on real phones.
- Components use semantic token classes only (`bg-surface text-muted`), logical utilities only (`ps-4`, `text-start`).
- Accessibility from Phase 7 is part of the component, not a later layer.
- Before calling it done: `npm run build` passes, the dev server runs, and `ux-check.mjs` passes on the states gallery in light and dark.

## B. Figma (only if a Figma MCP server is connected)

Detect it: look for Figma MCP tools in your tool list (e.g. `use_figma`, `get_design_context`, `create_new_file`, `generate_figma_design`, or tools prefixed `mcp__figma` / `mcp__plugin_figma`). If none, skip this part and tell the user how to connect Figma if they want it.

If connected:
1. **Load Figma's own skills first** if they're installed (e.g. `figma-use` before any `use_figma` call; `figma-generate-library` for variables and components; `figma-generate-design` for screens). They contain the tool rules; follow them. This skill decides *what* to build; theirs decide *how* to write it to Figma.
2. Ask for the target file URL, or create one with their create-file skill.
3. **Variables:** collection `Primitives` (raw colors, spacing, radius) and collection `Semantic` with modes `Light` and `Dark` aliasing primitives, named exactly like the CSS tokens (`color/action`, `color/text-muted`, `space/16`). Text styles from the type scale.
4. **Components:** one component set per component, with a `State` variant property (`Default, Pressed, Focus, Disabled, Loading, Error`) and size/type properties, bound to variables (no raw hex).
5. **Screens:** one frame per screen × state (390×844), built from component instances, named `Screen / State` (`Search results / Empty`), arranged in a grid: rows = screens, columns = states. For RTL, set text alignment to right and order auto-layout children right-to-left (don't rely on mirroring a frame).
6. Add the flow (Phase 2) as a FigJam/diagram or connectors between frames if the tools support it.
7. Screenshot the result and compare with the coded states gallery; differences are bugs in one of them.

## C. Handoff doc: `ux/09-handoff.md`

```markdown
# Handoff — <product>
## How to run
## Tokens (table: token · light · dark · use)
## Components (props, states, a11y notes, RTL notes)
## Screens & states (link to states gallery / Figma frames)
## Interactions & motion (durations, easing, what triggers what)
## Content rules (dialect, digits, formats, tone)
## Analytics events → success metrics from Phase 1
| Event | Fires when | Metric it feeds |
## Open questions / next steps
```

The analytics table closes the loop with Discover: each success metric has at least one event that measures it.

## Gate 9 checklist

- [ ] One token source; code (and Figma, if connected) use the same names and values, light and dark
- [ ] Code builds and runs; every screen × state reachable (`?state=`) and in the states gallery
- [ ] No raw hex or physical left/right in components
- [ ] Figma (if connected): variables with Light/Dark modes, components with State variants, one frame per screen × state, bound to variables; or a stated reason why Figma was skipped
- [ ] `ux/09-handoff.md` complete, incl. analytics events mapped to each success metric
- [ ] Final checker run: zero blocking items in light and dark
