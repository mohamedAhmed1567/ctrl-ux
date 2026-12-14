# Phase 6 · Anti AI-look

**Say to the user:** "Now a pass to remove the things that make apps look AI-generated, so it looks like it was made for your users, not from a template."

This is one phase, not the goal. A screen can pass every rule below and still fail the user. But these defaults are signals that nobody made a decision, and users notice them even when they can't name them.

The brief always wins: if the user or brand asks for one of these looks, use it well. The point is to never land on them by default.

## The tells, by layer

Go through the screens layer by layer and list every hit with its location. Then fix.

**Color**
- Purple/indigo-to-blue (or pink-to-orange) gradients on buttons, heroes, text or backgrounds.
- Gradient text (`background-clip: text`) on headings.
- Glows, neon shadows, colored `box-shadow` around cards.
- Pure gray neutrals with no tint; `#000` dark mode; or the opposite cliché, cream `#F5F0E8`-style background with a terracotta accent on a product that has nothing to do with it.
- Accent color sprinkled on everything (icons, borders, headings) so nothing stands out.
- Status colors used decoratively.

**Type**
- The default sans (Inter/Roboto/system) for a product with a personality; Cairo or Tajawal on every Arabic element by default (they are fine fonts, but are the Arabic "nobody chose" default).
- Tracked ALL-CAPS eyebrow labels over every heading; small-caps labels.
- One word in a heading highlighted with a different color, italic or gradient.
- Everything bold, or every heading the same size, so hierarchy is flat.

**Layout**
- Everything in identical rounded cards with the same soft shadow; cards inside cards.
- One border radius on everything regardless of hierarchy (or `rounded-2xl` on all).
- Centered everything; symmetrical 3-column feature grids with icon + title + two lines.
- Uneven spacing (13px here, 18px there) instead of the scale.
- Numbered markers (01/02/03) on content that is not a sequence.

**Components and icons**
- Emoji as icons or as decoration in labels/buttons («🔥 الأكثر طلبًا», «⚡ احجز الآن»).
- "New ✨" / "AI-powered" badges, decorative pulsing dots, fake status lights.
- A random mix of icon styles (outline + filled + emoji). Pick one icon set and one stroke weight.
- Arrows glued to every button label ("Get started →").
- Avatars as generic gradient circles; stock 3D blobs.

**Copy**
- Greetings with exclamation marks and emoji («أهلاً يا بطل! 👋»), hype words, vague CTAs («ابدأ الآن», «Submit», «Learn more»).
- Meta strings joined with middle dots («٥ لاعيبة · ٦٠ دقيقة · نجيل صناعي») everywhere.
- Lorem ipsum, «Lorem Arabic», «John Doe», «Ahmed Mohamed» repeated, `$99`, 5.0 ratings.
- Invented stats, testimonials and logo walls.

**Motion**
- Every section fades and slides up on load; every card scales on hover; bouncy springs on serious actions.
- `transition: all`; animating width/height/top/left; no reduced-motion fallback.

**Data and imagery**
- Charts and numbers that are decorative rather than meaningful.
- Generic hero illustrations of people with laptops. If there's an image, it shows the product's real world (an actual pitch at night under floodlights), or there's no image.

## How to fix (in this order)

1. **Spacing** to the scale. Rhythm changes how everything else reads.
2. **Color**: quiet the chrome to tinted neutrals + one accent; remove gradients/glows unless they carry meaning.
3. **Icons**: one set, one weight; remove decorative emoji.
4. **Copy**: specific, action-named, in the user's dialect.
5. **Type**: the chosen families, a real scale, no tracked caps, no single-word highlights.
6. **Layout**: vary containers by hierarchy (not everything is a card; lists can be lists), radius by component size.
7. **The signature**: make sure the one memorable thing from the direction is actually there and everything else is quieter than it.
8. **Motion**: only motion that answers a user action or explains a change.

**Mirror test:** for each screen ask, "if I gave the same prompt for a different product, would I get this same screen?" If yes, change one decision that ties it to this product's world (data, signature, imagery, copy), and note which.

## Gate 6 checklist

- [ ] Every tell above was checked; hits listed with locations in `ux/08-critique.md` (or a Phase 6 section)
- [ ] No gradient/glow/emoji-icon/tracked-caps/single-word-highlight unless the brief asked for it
- [ ] Chrome is quiet: tinted neutrals + one accent; status colors only for status
- [ ] One icon set, one stroke weight
- [ ] Spacing values all come from the scale
- [ ] Copy is specific and action-named, no hype or filler
- [ ] Mirror test done per screen; the signature element exists
