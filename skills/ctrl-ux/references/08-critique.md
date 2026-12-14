# Phase 8 · Self-critique

**Say to the user:** "Now I review my own work the way a design lead would, against 10 standard usability rules, fix the biggest problems, and show you before and after."

Self-critique only works if it's honest. Score as a skeptical reviewer who didn't make it: someone using the app for the first time, on a small phone, outdoors, in a hurry. A design that scores 4/4 everywhere on the first pass was not looked at hard enough.

## 1. Capture "before"

Screenshot the key screens and states (`node <skill-dir>/scripts/ux-check.mjs <page> --mobile --screenshot ux/screenshots/before.png`) and save the checker's output (`--json ux/check-before.json`).

## 2. Walk the main task

Do the primary job from the flow as the persona, step by step, out loud in short notes: where would they hesitate, misread, mis-tap, or worry? Then walk one failure branch (e.g. payment fails) and one no-data branch.

## 3. Score Nielsen's 10 heuristics (0–4)

0 = severe problems, 1 = major, 2 = noticeable, 3 = minor, 4 = no issues found. Each score needs **evidence** (screen + what you saw), not an opinion.

| # | Heuristic | Ask |
|---|---|---|
| 1 | Visibility of system status | Does the user always know what's happening: loading, saved, booked, held for 10 min, offline? |
| 2 | Match with the real world | Their words, their dialect, their units (EGP, local times), their mental model (pitches, slots, teams)? |
| 3 | User control and freedom | Back, cancel, undo, edit after error, change slot without restarting? |
| 4 | Consistency and standards | Same word for same action, platform conventions (back arrow position in RTL, bottom nav), consistent components? |
| 5 | Error prevention | Disabled until valid with a reason, confirmations for costly actions, slot held during payment, no double charge? |
| 6 | Recognition rather than recall | Choices visible, recent pitches/teams remembered, summary shown before paying? |
| 7 | Flexibility and efficiency | Shortcuts for repeat users ("book same as last week"), sensible defaults, quick filters? |
| 8 | Aesthetic and minimalist design | Each screen shows only what the decision needs; one primary action; no AI-look tells left? |
| 9 | Help users recognize, diagnose, recover from errors | Plain-language errors with a fix and a recovery action, input kept? |
| 10 | Help and documentation | Is help available where questions arise (cancellation policy at checkout, pitch rules), not in a separate FAQ only? |

## 4. Find and rank issues

List each issue with: heuristic #, screen/state, what's wrong, severity:

- **P0 blocker**: user can't complete the job or loses money/data
- **P1 major**: frequent confusion or error; accessibility failure
- **P2 minor**: friction, inconsistency
- **P3 polish**

Merge in the checker's blocking items and any Phase 6 tells you missed.

## 5. Fix the top issues

Fix **all P0 and P1**, and at least the **top 5 issues overall**. For each: what changed, in which file. Don't just fix the symptom on one screen; if it's a component or token issue, fix it at the source.

## 6. Capture "after" and re-score

Re-run the checker (`--screenshot ux/screenshots/after.png --json ux/check-after.json`) and re-score. Only raise a score if the evidence changed.

## Output: `ux/08-critique.md`

```markdown
# Critique
## Walkthrough notes
## Scores
| # | Heuristic | Before | After | Evidence |
| … | Total | 27/40 | 34/40 | |
## Issues
| ID | Sev | Heuristic | Screen/state | Problem | Fix | Status |
## Before / after
![before](screenshots/before.png) ![after](screenshots/after.png)
| Checker | Before | After |  (blocking items, contrast fails, small targets, missing states, RTL issues)
## Gate 8
```

When showing the user, put the before/after screenshots side by side (or one per line) and the scores table: that's the most convincing part of the whole process.

## Gate 8 checklist

- [ ] Main task, one failure branch and one no-data branch walked as the persona
- [ ] All 10 heuristics scored with evidence (before and after)
- [ ] Issues ranked P0–P3; all P0 and P1 fixed; at least top 5 fixed
- [ ] Fixes made at the source (token/component) where applicable
- [ ] Before/after screenshots and checker numbers recorded
- [ ] After-checker has zero blocking items (or written waivers)
