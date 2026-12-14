# Phase 1 · Discover

**Say to the user (adapt):** "First I want to understand who this is for and what 'working' looks like, so every screen has a reason to exist."

Most generic UI starts from a feature list. Senior designers start from a person in a situation. The output of this phase is short, but every later decision cites it.

## Read before asking

Look at what already exists: the prompt, README, `package.json`, any existing screens, copy, brand assets, analytics names in code. Answer what you can yourself. Only ask about what you truly cannot infer.

## What to pin down

1. **Primary user.** A specific person, not a demographic band. "Karim, 26, organizes a weekly 5-a-side game for 9 friends from work, books from his phone on the metro, pays by card or wallet, hates chasing people for money." Name 1 primary user and, at most, 1 secondary (e.g. the pitch owner).
2. **Context of use.** Where, when, on what device, with how much attention, on what network. (One-handed on a crowded metro on 4G is a design constraint, not color.)
3. **Problem today.** What they do now and what hurts. Workarounds reveal the real job (WhatsApp groups, calling pitch owners, cash).
4. **Job to be done.** One sentence: *When [situation], I want to [motivation], so I can [outcome].* Add 1–2 secondary jobs if needed.
5. **Success metrics.** How we know the design works. At least one **user-outcome** metric and one **business** metric, each measurable:
   - Task success: "% of first-time users who complete a booking", "time from open to confirmed booking < 60 s".
   - Errors: "payment failure rate", "bookings cancelled within 10 min".
   - Business: "repeat bookings per user per month", "conversion from slot view to paid".
   Give a target if you can justify one; otherwise say "baseline in first 2 weeks".
6. **Constraints.** Platform(s), stack, language/dialect, RTL, payment methods, brand assets, deadline, legal (refunds, data).
7. **Out of scope.** What we are deliberately not designing now. This protects the flow from feature creep.
8. **Riskiest assumption.** The one belief that, if wrong, breaks the product (e.g. "people will pay upfront instead of cash at the pitch"). The design should make it testable.

## Asking (only if unclear)

One message, at most 6 questions, each with a default. Example:

> Before I design, a few quick ones (reply with numbers, or "go" to accept my defaults):
> 1. Who books, the organizer or each player? *(default: the organizer, and splits the cost later)*
> 2. Payment: card, wallet (Vodafone Cash / InstaPay / Fawry), or cash at the pitch? *(default: all three, card first)*
> …

## Market-specific realism

Ground choices in the user's actual world, not a generic US SaaS. For an Egyptian consumer app that means: Egyptian colloquial copy, EGP prices with realistic ranges, local payment methods, neighborhoods by real names, evening peak hours, patchy mobile data, Android majority with small and mid-range screens. Getting these right is a big part of not looking generated.

## Output: `ux/01-discover.md`

```markdown
# Discover — <product>
Assumptions (if user did not answer): …
## Primary user
## Context of use
## Problem today
## Job to be done
## Success metrics
| Metric | Type | Target | How measured |
## Constraints
## Out of scope
## Riskiest assumption → how the design tests it
## Gate 1
```

## Gate 1 checklist

- [ ] Primary user is a specific person with context (device, place, attention, network)
- [ ] Job to be done written as When / I want to / so I can
- [ ] ≥1 user-outcome metric and ≥1 business metric, each measurable
- [ ] Platforms, language/dialect and RTL need are decided
- [ ] Out of scope listed
- [ ] Riskiest assumption named
- [ ] Every open question either answered by the user or recorded as an assumption with a default

**Then stop and ask for approval**, unless the user said not to wait.
