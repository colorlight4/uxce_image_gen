# PLAYBOOK — how Felix runs this project with Claude Code

One milestone is typically 2–4 sessions. Every session ends with a handoff file + TASKS.md update
(that's the convention; the session lead does it, or you prompt for it at the end — see below).

## Model roles

- **Sonnet drives.** Every implementation session is a Sonnet session. Sonnet owns the task,
  writes the code, and writes the handoff.
- **Haiku gets delegated work.** Sonnet hands Haiku anything well specified and mechanical:
  tests for a pure function, a try/catch error path with spec'd copy, UA lists, fixture files,
  running and summarizing the check scripts, TASKS.md bookkeeping. Haiku never decides design.
- **Opus reviews and unblocks.** Opus reviews each milestone and takes complex issues only:
  architecture or schema questions, a bug Sonnet failed twice on, cross-module design, launch.
  Opus does not implement routine tasks.

### Routing guide

| Work | Model | How |
|---|---|---|
| Feature/UI task, cross-file change, anything with a judgement call | Sonnet | Session prompt below |
| Fully specified, one file, no decisions (tests for a pure fn, spec'd error copy, mechanical wiring, fixtures) | Haiku | Sonnet delegates via the Task tool, mini-prompt below |
| Milestone done | Opus | Review prompt below |
| Schema/architecture question in a handoff's "Open questions" | Opus | Escalation prompt below |
| Sonnet failed 2 attempts on the same problem | Opus | Escalation prompt below |

Rule of thumb for Sonnet: if you could write the task as a 5-line spec with a testable result and
no "decide", "choose" or "design", delegate it to Haiku. Review the agent's diff before you mark the task done.

## Ready-made prompts

Fill in from TASKS.md and the latest handoff, send as the *first* message of a new session.

**Sonnet implementation session** (`/model sonnet` first):

> Milestone <M>, session <n> of <N>: work through <IDs> in TASKS.md.
>
> Goal: <one sentence: what works for the user after this session>.
>
> Read first: CLAUDE.md, handoffs/<latest>.md, PLAN.md (<M>), SPEC.md sections <R…>,
> <1–3 code files this touches>. Skip the rest unless you need it.
>
> Scope:
> - <ID>: <concrete behaviour, edge cases, constraints>
> - <ID>: …
> - Delegate to Haiku (Task tool, agent <scaffolder|test-writer>): <ID or sub-step>, using the
>   mini-prompt in PLAYBOOK.md. Review its diff before marking the task done.
>
> Done when:
> - <testable checks, one per line>
>
> Out of scope: <neighbouring tasks/files not to touch>.
>
> Rules: don't modify config/schema.json without flagging it. Don't push. If something is
> ambiguous, pick the simplest option and log it under "Decisions" in the handoff. After 2 failed
> attempts at the same problem, stop and write it up as an open question for Opus.
>
> At the end: run `node scripts/check-config.mjs`, `node scripts/check-assets.mjs` and all tests.
> Write handoffs/NNN-<name>.md from the template. Update only the TASKS.md rows you worked on.
> Reply in at most 15 lines, then add a browser and iPhone checklist for me.

**Haiku mini-prompt** (Sonnet sends this via the Task tool; it must stand alone):

> Task <ID> from TASKS.md: <one-line task>. File(s): <paths>. Exact behaviour: <spec, copy text,
> inputs → outputs>. Don't touch other files or config/schema.json. Run <test/check command> and
> report what you changed plus the output. If anything is unclear, stop and say so instead of guessing.

**Opus review session** (after each milestone):

> Milestone <M> review: review <IDs> against PLAN.md and SPEC.md.
>
> Goal: decide whether <M> is done and whether <next M> can start.
>
> Read first: CLAUDE.md, the <M> handoffs in handoffs/, PLAN.md (<M>), SPEC.md sections <R…>,
> ARCHITECTURE.md, and the files the handoffs list as changed.
>
> Scope:
> - Mark every PLAN.md "Done when" item as verified, verified by Felix on device, or open.
> - <milestone-specific risks to check>
> - Only judge what needs Opus: correctness, architecture fit, spec gaps. Delegate running the
>   check scripts and tests to Haiku and read its summary.
>
> Out of scope: fixing findings. Write each as a TASKS.md row with a model (Haiku/Sonnet/Opus) and a reason.
>
> Rules: don't modify code or config/schema.json. Don't push.
>
> At the end: list findings with file:line and severity, add the TASKS.md rows, and reply in at
> most 15 lines with a verdict: <M> done yes/no, <next M> can start yes/no.

**Opus escalation** (blocked, or a schema/architecture question):

> Escalation from <M> session <n>: <one-line problem>. Read handoffs/<latest>.md (Open questions)
> and <files>. Decide <the question> and record the decision in a short handoff. Change code only
> if the fix can't be specified for Sonnet. Otherwise add a TASKS.md row for Sonnet or Haiku. Don't push.

## How results come back

Every session must end with:
1. check command output (the two node scripts + tests)
2. `handoffs/NNN-<short-name>.md` — goal, changed files, checks run, decisions, open questions, next step
3. TASKS.md statuses updated (todo → doing → review → done), only for rows touched

If a session forgets, the next session's first prompt is:
> Finish the session convention: write the missing handoff and update TASKS.md, then start <IDs>.

## Milestones at a glance

- **M1** (Sonnet ×2–3 sessions): render core + config in browser; portrait only
- **M2** (Sonnet ×2–3): upload, EXIF/HEIC, pinch/zoom
- **M3** (Sonnet ×2): all formats, phase auto, optional features
- **M4** (Sonnet ×1–2): share/download/in-app fallback
- **M5** (Sonnet ×1): preview.html, deploy, robots/favicon/CSP
- **M6** (Opus review + Felix): a11y/privacy audit + real-device tests
- **M7** (Opus review + Felix): real assets, rehearsal, launch

Timeline: M1–M5 done before end of 2026 (ticket release Q1 2027). Real assets from Felix gate M6
polish, not the code milestones.
