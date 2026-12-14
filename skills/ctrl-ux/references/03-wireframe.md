# Phase 3 · Wireframe

**Say to the user:** "Here are the screens in plain gray boxes. No colors yet, on purpose: this is where we agree on what's on each screen and what matters most. It's 10x cheaper to change now."

Color and polish hide hierarchy problems. In grayscale, if the most important thing on the screen isn't obviously the most important, no palette will save it.

## Rules

- **Grayscale only.** 3–4 grays, one font (system), no icons beyond simple placeholders, no images (a box with an × or a label like `[pitch photo]`).
- **Real content, not lorem ipsum.** Real labels, realistic names, prices and lengths in the product's language. Hierarchy depends on actual text length; Arabic text is often 20–30% longer or shorter than English, and line breaks differ.
- **Hierarchy first.** For each screen, write above the frame: *Primary question this screen answers* and *Primary action*. Then make the frame say that at a glance: the primary action is the most visually prominent element, and there is exactly one.
- **Order by user priority**, not database order. What does the user need to decide here? Put that first.
- **Platform conventions.** Mobile: content in the thumb zone, primary action reachable at the bottom, bottom navigation for ≤5 top-level destinations, back in the top start corner. Web: F/Z scan, max content width, nav at top or side.
- **Include the branch screens** from the inventory (empty, error, offline), not only the happy path. Rough is fine.
- **Direction.** If the product is Arabic/RTL, wireframe in RTL from the start (`dir="rtl"`): start is on the right, back arrows point right, progress fills from the right. Retrofitting direction later breaks layouts.

## Format: `ux/03-wireframes.html`

One self-contained HTML file. Each screen is a phone-sized frame (390×844 for mobile, or a 1280-wide section for web), laid out in a row or grid, with a caption above each: screen name, the question it answers, its primary action. Use plain CSS with a handful of grays. Add `data-screen="<name>"` to each frame so the frames can later be matched to the hi-fi screens.

Take a screenshot (Playwright, or the checker's `--screenshot`) and show it to the user, or tell them to open the file.

## Annotations

Number the notes in the frame (①②③) and list them under it: behaviors that a static frame can't show ("① sticky; ② collapses to a chip when scrolling", "③ disabled until a slot is chosen; tap explains why").

## Gate 3 checklist

- [ ] Every screen in the flow's inventory has a wireframe, including empty/error/offline variants
- [ ] Each frame states the question it answers and has exactly one primary action
- [ ] The primary action is the most prominent element in grayscale
- [ ] Real content in the target language, realistic lengths (incl. one long value)
- [ ] Mobile: primary action reachable by thumb; navigation pattern fits ≤5 destinations
- [ ] RTL products are wireframed RTL
- [ ] No color, brand or decoration yet

**Then stop and ask for approval** (show the screenshot), unless the user said not to wait.
