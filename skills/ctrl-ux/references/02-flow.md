# Phase 2 · User flow

**Say to the user:** "Now I'm mapping every path through the app, including the unhappy ones (failed payment, no results, going back), so no screen is a dead end."

AI-made UIs design the happy path and stop. Real users hit the other paths constantly: the network drops, the slot gets taken while they pay, they press back mid-checkout, they have no bookings yet. A flow that lists those branches now is cheap; discovering them after the UI is built is expensive.

## How to build it

1. Start from the job to be done in `01-discover.md`. Write the **happy path** as numbered steps, one screen or system action per step.
2. For **every step**, walk this branch list and write what happens. If it can't happen, say `N/A` and why.

| Branch | Ask |
|---|---|
| Success | What does the user see, and what can they do next? |
| Failure | What can fail here (validation, server, payment, permission denied, conflict)? What does the user see, and how do they recover without losing what they entered? |
| Back / cancel | What happens to their progress? Is anything held (a reserved slot) and released? Is a confirmation needed before discarding? |
| No data | First use, zero results, filters too narrow, nothing booked yet. What helps them move forward? |
| Loading / slow | What shows while waiting? After how long do we show a message? |
| Offline | What still works, what is queued, what is blocked? |
| Interrupted | App backgrounded, phone call, session expired, payment app switch (deep link back). |
| Permissions | Location / notifications denied. Is there a manual alternative? |
| Edge | Time-based conflicts (slot taken by someone else, slot in the past), duplicate action (double-tap pay), very long names. |

3. Draw the flow as a **Mermaid** diagram (renders in GitHub, VS Code and most viewers). Use one node per screen/state, diamonds for decisions, and label failure edges.
4. Add a **screen inventory**: the unique list of screens and the states each one needs. This becomes the checklist for Phase 5.

## Output: `ux/02-flow.md`

```markdown
# Flow — <job>
## Happy path
1. Home → …
## Branches
### Step 3 · Choose slot
- Success: …
- Failure: slot taken during selection → inline message on the slot + next 3 free slots suggested
- Back: returns to pitch details, selection kept
- No data: no free slots today → "next available: tomorrow 8 pm" + switch-day chips
- Loading: skeleton of slot grid; > 8 s → "still loading" + retry
- Offline: cached slots shown greyed, "can't book offline" banner, booking disabled
## Diagram
```mermaid
flowchart TD
  ...
```
## Screen inventory
| Screen | States needed |
|---|---|
| Search results | loading, results, empty (no pitches), error, offline |
## Gate 2
```

Tip: when there are more than ~15 nodes, split into sub-flows (Find, Book, Pay, Manage booking) rather than one unreadable diagram.

## Gate 2 checklist

- [ ] Happy path covers the full job, from entry to the outcome in the JTBD (and the step after: what they do next)
- [ ] Every step has Success, Failure, Back, No data answered (or N/A with a reason)
- [ ] Loading, Offline and Interrupted considered for steps that hit the network or another app
- [ ] Every failure has a recovery path that keeps the user's input
- [ ] No dead ends: every screen has a way forward and a way back
- [ ] Mermaid diagram present and consistent with the steps
- [ ] Screen inventory lists every screen with its required states
