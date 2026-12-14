# ctrl-ux

**A senior product designer inside Claude Code.** You describe the app; ctrl-ux takes it from "who is this for?" to tested, all-state screens and a handoff to code or Figma, checking its own work at every step.

Most AI-made UI is a pretty happy path: one perfect screen, made-up data, and nothing for when the network drops or there are no results. Removing the "AI look" helps, but it's only one part of the job. ctrl-ux runs the whole process a real designer would, and won't move to the next phase until the current one passes its checklist.

## The nine phases

| # | Phase | You get |
|---|---|---|
| 1 | **Discover** | Who the user is, the job they need done, how we'll know it works. *Pauses for your approval.* |
| 2 | **User flow** | Every path: success, failure, back, no data, offline |
| 3 | **Wireframe** | Grayscale screens to agree on what matters most. *Pauses for your approval.* |
| 4 | **Design system** | Colors (light + dark), spacing, type scale, components in every state |
| 5 | **UI** | Every screen in loading / empty / error / success / offline, with realistic data |
| 6 | **Anti AI-look** | Removes the default "generated" choices |
| 7 | **Accessibility + Arabic/RTL** | WCAG AA contrast, 44px targets, keyboard, focus; mirroring, bidi numbers, Arabic fonts |
| 8 | **Self-critique** | Scores itself on Nielsen's 10 heuristics, fixes the top issues, shows before/after |
| 9 | **Handoff** | React + Vite + Tailwind (or your stack) and/or Figma frames, from the same tokens |

You don't need to be a designer: each phase is explained in a line or two as it happens.

## Install

Inside Claude Code:

```
/plugin marketplace add mohamedAhmed1567/ctrl-ux
/plugin install ctrl-ux@ctrl-ux
```

Then just ask: *"Design a mobile app for booking 5-a-side pitches in Cairo"*, *"صمم لي شاشات تطبيق حجز ملاعب"*, or *"redesign my dashboard, it looks AI-generated"*.

## The checker

`skills/ctrl-ux/scripts/ux-check.mjs` opens your page in a real browser and reports:

- **Missing states**: every screen needs loading, empty, error, success and offline
- **Contrast** below WCAG AA (works with `oklch()` and dark mode)
- **Touch targets** under 44×44 px
- **Keyboard focus** that isn't visible
- **Labels**: icon buttons without names, placeholder-only fields, images without alt
- **Overflow**: horizontal scroll, long Arabic text spilling out of a screen
- **RTL**: missing `dir`/`lang`, letter-spacing or italic on Arabic, tight Arabic line-height, mixed digit systems, un-isolated phone numbers, physical `left/right` CSS
- **AI-look tells**: purple gradients, gradient text, emoji icons, tracked caps, `transition: all`

```bash
npm i -D playwright && npx playwright install chromium     # once, in your project
node <plugin>/skills/ctrl-ux/scripts/ux-check.mjs http://localhost:5173/states --mobile --rtl
node <plugin>/skills/ctrl-ux/scripts/ux-check.mjs ux/05-states.html --mobile --theme dark --json ux/check.json
```

It exits with code 1 on blocking problems, so it can also run in CI.

## Figma

If the [Figma MCP server](https://github.com/figma/mcp-server-guide) is connected, Phase 9 also builds Figma variables (Light/Dark), components with state variants, and one frame per screen × state, using Figma's own skills for the tool calls. Without it, everything still works in code.

## Arabic and RTL

RTL is first-class when your product is Arabic or bilingual, and stays out of the way when it isn't. Copy follows your users' dialect (Egyptian colloquial for Egyptian consumer apps, MSA when asked). Western digits are the default, with Arabic-Indic as an option. Fonts are free Google Fonts, chosen by personality.

## License

MIT © Ctrl + AI. See [CREDITS.md](CREDITS.md) for the projects that inspired it.
