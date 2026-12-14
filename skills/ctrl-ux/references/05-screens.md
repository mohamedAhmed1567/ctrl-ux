# Phase 5 · UI: every screen in every state

**Say to the user:** "Now the real screens, and not just the perfect version: what each one looks like while loading, when there's nothing to show, when something fails, and when you're offline."

A screen is not done when its happy state looks good. It's done when all its states exist and each one helps the user take the next step.

## The state matrix

From the flow's screen inventory, build a matrix and fill every cell (or `N/A — reason`):

| Screen | loading | empty | error | success / content | offline | (partial, e.g. some data) |
|---|---|---|---|---|---|---|

What good looks like per state:

- **Loading:** skeletons shaped like the real content (not a lone centered spinner) for content; in-button spinners for actions. Keep layout stable (no jump when data arrives). After a long wait (~8 s) say so and offer retry.
- **Empty:** say *why* it's empty and what to do next, with one action. Distinguish first-use empty ("no bookings yet → find a pitch"), no-results empty ("no pitches in Maadi at 9 pm → try 10 pm / nearby areas"), and cleared empty. Short; an illustration is optional and only if it's specific to the product.
- **Error:** what happened in plain words, what the user can do, and a recovery action (Retry, Edit, Use another method). Keep the user's input. Never just "Something went wrong". Errors don't apologize or joke; they direct. Field errors sit under the field and are announced to screen readers.
- **Success / content:** with realistic data (below). Confirmation screens state exactly what happened and what comes next (booking reference, time, place, add to calendar, share with team).
- **Offline:** a persistent but calm banner, cached content still readable, actions that need the network disabled with the reason, or queued with clear feedback. Reconnect restores automatically.

## Realistic data

Fake data is one of the biggest "generated" tells. Use content that looks like the real world of the user:

- Real-looking names for the market (Egyptian: محمود عبد الرحمن، نورهان، Karim Adel), real neighborhoods (مدينة نصر، المعادي، التجمع الخامس، الشيخ زايد), realistic prices (EGP, ranges that match the market), realistic times (peak 8–12 pm), realistic ratings (4.3 with 127 reviews, not 5.0 everywhere).
- **Stress content in every list and card:** one very long value (a long Arabic pitch name like «ملاعب نادي الشمس الرياضي - فرع التجمع الخامس بجوار بوابة ٣»), one very short, a missing optional field (no photo, no rating yet), a large number (12,450 ج.م), and mixed-direction text (an Arabic sentence with a Latin brand or a phone number).
- Numbers formatted for locale with `Intl.NumberFormat` / `Intl.DateTimeFormat` (`ar-EG`, with `numberingSystem: 'latn'` for Western digits).
- Never invent claims, testimonials, user counts or partner logos as if they were real. Use clearly placeholder slots if the product has none yet.

## Copy

- Write from the user's side, in their dialect (Egyptian consumer app → Egyptian colloquial: «احجز»، «مفيش ملاعب فاضية الساعة دي»، «جرّب تاني»). MSA only when asked or for legal text.
- A button says what happens: «ادفع ٨٥٠ ج.م» not «تأكيد». The same action keeps the same word through the flow (button «احجز» → toast «اتحجز»).
- Sentence case in English, no exclamation marks, no hype words (Arabic hype counts too: «ثوري»، «بضغطة زر»).

## Mobile specifics (phone-sized HTML prototype)

- Frame 390×844 (also check 360×780 for small Android). Respect safe areas (`env(safe-area-inset-*)`).
- Primary actions in the bottom third; sticky bottom CTA on decision screens; bottom sheets for pickers.
- Inputs use the right keyboard (`inputmode="numeric"`, `type="tel"`, `autocomplete`).
- Every tappable thing ≥ 44×44 with ≥ 8px between targets.

## The state contract (for the checker)

So that `scripts/ux-check.mjs` and reviewers can find every state, the prototype must expose a **states gallery**: a page (e.g. `ux/05-states.html` or a `/states` route) that renders every screen in every state side by side, each wrapped in:

```html
<section data-screen="search-results" data-state="empty" aria-label="Search results — empty">
  …the real screen component rendered in that state…
</section>
```

Allowed `data-state` values: `loading`, `empty`, `error`, `success`, `offline`, plus any custom ones (`partial`, `slot-taken`). `success` means the normal content state. A screen whose state is genuinely impossible declares it: `<section data-screen="receipt" data-state="empty" data-na="Receipt only exists after payment">` (empty element).

Also make the real app support `?state=<name>` (or a dev toggle) so each state is reachable for demos. In React, a simple approach: each screen takes a `state` prop, and the gallery maps screens × states.

## Gate 5 checklist

- [ ] Every screen in the inventory is built
- [ ] State matrix complete: each screen has loading, empty, error, success, offline (or N/A with a reason)
- [ ] Every empty and error state has a clear next action; errors keep the user's input
- [ ] Realistic, market-specific data, incl. one long value, one missing value and mixed-direction text per list
- [ ] Copy in the user's dialect, action-named buttons, consistent verbs
- [ ] States gallery follows the `data-screen` / `data-state` contract
- [ ] Light and dark both render correctly (screenshot both)
- [ ] `ux-check.mjs` run; state coverage section has no missing states
