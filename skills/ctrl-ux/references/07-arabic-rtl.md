# Phase 7b · Arabic and RTL

Use this when the product is Arabic or bilingual. **Read it before Phase 3** (direction shapes the wireframe) and check it again at Gate 7. For English-only products, skip it entirely and don't add RTL.

**Say to the user:** "Arabic isn't English flipped. I'm checking what should mirror and what shouldn't, how numbers and English words sit inside Arabic sentences, and that the Arabic font and spacing actually read well."

The most common RTL failure is an LTR design with Arabic words poured in: text runs right-to-left while the layout, arrows and progress still run left-to-right.

## 1. Direction setup

- `<html lang="ar" dir="rtl">` (or `lang="ar-EG"`). For bilingual apps, switch both attributes with the language, not just the strings.
- **Logical properties everywhere**: `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `border-start-start-radius`, `text-align: start`. Tailwind: `ms-* me-* ps-* pe-* start-* end-* text-start text-end rounded-s-* rounded-e-* border-s border-e`. Prefer `gap` for spacing between siblings. Any `left/right`, `ml-/mr-/pl-/pr-`, `text-left` is a bug for one of the two directions.
- Flexbox and grid follow `dir` automatically; `flex-direction: row-reverse` to "fake" RTL is a bug.
- Never mirror a whole container with `transform: scaleX(-1)`.

## 2. What to mirror and what not

| Mirror | Don't mirror |
|---|---|
| Overall layout: nav, sidebars, start/end alignment | Photos and illustrations of real things |
| Back/forward arrows, chevrons, "next" buttons (back points →) | Media controls: play, pause, fast-forward, seek bar of a video |
| Progress bars, steppers, sliders (fill from right) | Clocks, circular "refresh/sync" arrows, timers |
| Carousels and swipe direction (next is to the left) | Checkmark, plus, close ×, search magnifier |
| Breadcrumbs, list indentation, tree expand arrows | Logos, brand marks, anything with Latin letters |
| Undo/redo, reply, send, "open drawer" icons | Digits and numbers themselves (always read LTR) |
| Icon + label order in buttons and list items | Phone numbers, card numbers, codes, URLs, emails |
| Horizontal timelines and tabs order | Download ↓ / upload ↑ (vertical) |
| Time-series charts' x-axis in Arabic-first products (choose once, be consistent) | Maps (north is north), football pitch diagrams, game boards |

Mirror an icon with a class only on that icon: `[dir="rtl"] .icon-dir { transform: scaleX(-1) }` (Tailwind: `rtl:-scale-x-100`), or use the mirrored glyph from the set.

## 3. Bidi: numbers and Latin inside Arabic

- Wrap Latin words, brand names, numbers with signs, codes and user-entered text in `<bdi>` (or `unicode-bidi: isolate`) so punctuation doesn't jump: «الحجز رقم <bdi>MLB-20417</bdi> اتأكد».
- Signed or unit values: `<bdi dir="ltr">+20 10 1234 5678</bdi>`, `<bdi dir="ltr">-15%</bdi>`.
- Inputs for phone, email, card, promo code: `dir="ltr"` + `text-align: end` (they type LTR but align with the RTL form). Name and free-text inputs: `dir="auto"`.
- Ranges and times: «٨ م - ١٠ م» or «8 - 10 م»; test that the dash and «م/ص» stay in place. Prefer showing duration explicitly («ساعتين، من 8 لـ 10 م»).
- Currency: «850 ج.م» (number then unit in Arabic). Use `Intl.NumberFormat('ar-EG', { style: 'currency', currency: 'EGP', numberingSystem: 'latn' })` and check the output, or format the number and append the unit yourself, consistently.

## 4. Digits

- **Default: Western digits (0–9)**, common in Egyptian apps and tech products. **Option: Arabic-Indic (٠–٩)** for traditional/government/religious contexts or when the user asks.
- One system per product. Never mix on a screen (a price in 850 next to a time in ٨:٠٠).
- Always format through `Intl` with `numberingSystem: 'latn'` or `'arab'`, so dates, times and prices all follow the choice.
- Prices and times in lists use `tabular-nums` so columns line up.

## 5. Arabic fonts (free Google Fonts, chosen by personality)

| Personality | Arabic UI family | Notes |
|---|---|---|
| Precise, trustworthy, calm (fintech, booking, tools) | **IBM Plex Sans Arabic** | Clear at small sizes, matching Plex Sans for Latin |
| Friendly, modern, rounded | **Readex Pro** | Covers Latin too; one texture for mixed lines |
| Sporty, energetic, bold headlines | **Noto Kufi Arabic** (headlines) + IBM Plex Sans Arabic or Noto Sans Arabic (body) | Kufi's geometry reads strong and athletic at large sizes |
| Contemporary, confident, Egyptian-familiar | **Cairo** | Good wide range of weights; choose it on purpose, not by default |
| Light, simple, airy | **Tajawal** | Thin weights look elegant, but check contrast and size at 300/400 |
| Neutral, everyday, wide script coverage | **Noto Sans Arabic** | Safe body face |
| Geometric, modern display | **Alexandria**, **Changa** (condensed, sporty) | Use for headings/numbers only |
| Traditional, literary | **Noto Naskh Arabic**, **Amiri** for reading text | Not for dense UI |

Rules:
- Pick one Arabic family (two at most: display + body). Pair with a Latin family of similar color and x-height (often the same superfamily).
- Load only the weights you use (`&display=swap`), and subset to Arabic + Latin.
- `letter-spacing: 0` on Arabic, always. Tracking breaks the joined letters.
- No italic on Arabic (browsers fake it by slanting); use weight or color. No `text-transform`.
- Size: Arabic looks smaller than Latin at the same px. Body 16–17px on mobile, captions ≥ 13px, nothing interactive < 14px.
- **Line height:** body 1.6–1.8, headings 1.3–1.5, buttons/inputs: check dots and marks aren't clipped (avoid fixed heights; use padding + min-height). Tight Latin hero line-heights (≤ 1.2) clip Arabic.
- Don't justify UI text; don't stretch words with tatweel (ـ).
- Truncation: prefer `line-clamp` over single-line ellipsis for names; long Arabic names are common.

## 6. Copy

- Dialect follows the target user: Egyptian consumer apps → Egyptian colloquial («احجز»، «مفيش ملاعب فاضية»، «جرّب تاني»، «اتحجز خلاص»); MSA only when asked or for legal/payment terms. Don't mix registers on one screen.
- Arabic punctuation: «،» «؛» «؟», quotes «» chosen once, no space before punctuation.
- Gender: imperatives are gendered (احجز / احجزي). For a mixed audience, prefer noun or first-person labels («الحجز»، «تأكيد الدفع»، «احجزلي»), or use the masculine form only if the audience truly is majority male and the user agrees.
- No Franco-Arabic (3arabizi) in UI unless it's the brand's voice. Keep spelling consistent (ة/ه, ى/ي).
- Avoid translated-English word order and calques («اضغط هنا للمزيد»). Read every string out loud the way the user would say it.

## 7. Layout details

- Bottom nav order starts from the right; the first (home) tab is rightmost.
- Back button: top right, arrow pointing right.
- Swipe-to-go-back gesture and drawer open from the right edge.
- Form labels above fields, right-aligned; checkbox/radio on the right of their label.
- Sheets and toasts: text aligned start (right); close × at the top left.

## Gate 7b checklist

- [ ] `lang` and `dir` set on `<html>` (switch both in bilingual apps)
- [ ] No physical `left/right` / `ml-/mr-/pl-/pr-` / `text-left` in the code (checker's stylesheet scan is clean or each hit justified)
- [ ] Directional icons mirrored; non-directional icons, media controls, logos, numbers not mirrored
- [ ] Phone/email/card/code inputs are `dir="ltr"` aligned to end; Latin and signed numbers isolated with `<bdi>`
- [ ] One digit system on every screen, formatted via `Intl`
- [ ] Arabic font chosen by personality, loaded with only needed weights; letter-spacing 0, no italic
- [ ] Arabic body line-height ≥ 1.6; no clipped marks in buttons/inputs; body ≥ 16px
- [ ] Long Arabic text tested in every list, card, button and header (no overflow, truncation is graceful)
- [ ] Copy in the chosen dialect, consistent, no translated phrasing
