# PLAYBOOK — how Felix runs this project with Claude Code

One milestone is typically 2–4 sessions. Every session ends with a handoff file + TASKS.md update
(that's the convention; the session lead does it, or you prompt for it at the end — see below).

## Which session, which model

| Situation | Setup |
|---|---|
| Starting a milestone, architecture/schema questions, reviews, blockers, launch | **Continue with Opus** (this planning session already runs on it) |
| Implementation tasks (T-0xx assigned "Sonnet") | **New session**, first message: `/model sonnet`, then the Sonnet prompt below |
| Mechanical tasks (assigned "Haiku") | New session `/model haiku`, or ask the session lead to delegate to the Haiku agent |
| Stuck after 2 failed attempts on the same task | Back to Opus, paste the handoff file of the failing session |

Milestones M1–M5 are implementation-heavy: run them as Sonnet sessions that each end with a
review by Opus. M0 (this one) and M6/M7 reviews are Opus sessions.

## Ready-made prompts

Copy, fill in the task IDs from TASKS.md, send as the *first* message of a new session.

**Sonnet implementation session:**

> Work through tasks <IDs> in TASKS.md (milestone <M>). Read CLAUDE.md, the task's handoff
> dependencies, and SPEC.md section <R…> first. Follow ARCHITECTURE.md. When done: run
> `node scripts/check-config.mjs` and `node scripts/check-assets.mjs`, write a handoff file in
> handoffs/ from the template, and update TASKS.md statuses. Do not modify config/schema.json
> without flagging it as an open question in the handoff.

**Haiku agent call** (from any session, for a mechanical task):

> Use the Task tool with the agent <agent-name> (e.g. scaffolder, test-writer): "Task <ID> from
> TASKS.md: <one-line task>. Follow handoffs/<last handoff>.md. Report what you changed and the
> check output."

**Opus review session** (after each milestone):

> Review milestone <M>: read the handoff(s) in handoffs/, diff against SPEC.md acceptance
> criteria for <M> in PLAN.md, run the check commands, and check the render pipeline against
> ARCHITECTURE.md. List deviations and bugs with file:line, then update TASKS.md.

**Back to me (Opus) when:**
- a milestone is done (review above)
- an architecture or schema question came up in a handoff ("open questions" field)
- blocked after 2 failed attempts
- before launch (M7) and before the phase-switch rehearsal

## How results come back

Every session must end with:
1. check command output (the two node scripts)
2. `handoffs/NNN-<short-name>.md` — goal, changed files, checks run, open questions, next step
3. TASKS.md statuses updated (todo → doing → review → done)

If a session forgets, the next session's first prompt is:
> Finish the session convention: write the missing handoff and update TASKS.md, then start <IDs>.

## Milestones at a glance

- **M1** (Sonnet ×2–3 sessions): render core + config in browser; portrait only
- **M2** (Sonnet ×2): upload, EXIF/HEIC, pinch/zoom
- **M3** (Sonnet ×2): all formats, phase auto, optional features
- **M4** (Sonnet ×1–2): share/download/in-app fallback
- **M5** (Sonnet ×1): preview.html, deploy, robots/favicon/CSP
- **M6** (Opus + Felix): a11y/privacy audit + real-device tests
- **M7** (Opus + Felix): real assets, rehearsal, launch

Timeline: M1–M5 done before end of 2026 (ticket release Q1 2027). Real assets from Felix gate M6
polish, not the code milestones.
