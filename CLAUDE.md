# UXcamp Europe sharepic generator

Static, client-side sharepic generator for UXcamp Europe attendees. Three steps: pick an image →
pick a tagline → share. Vanilla JS + Canvas 2D, no build step, hosted on GitHub Pages. Maintainers
change the event only through `config/<year>.json` + `assets/<year>/` — never code.

## Hard rules

1. Static site on GitHub Pages. No backend, no plugins, nothing to install.
2. Client-side only: no uploads, no trackers, no external requests; self-hosted fonts/scripts.
   Visible privacy note in the UI.
3. Mobile-first: iOS Safari 16+ / Android Chrome, incl. Instagram/LinkedIn in-app browsers with a
   clean fallback; desktop Chrome/Safari/Firefox/Edge.
4. Config-only maintenance: masks, colors, logo, images, taglines, formats, features and phase
   change only via `config/<year>.json` + `assets/<year>/`, editable in the GitHub web editor.
5. Phases pre/live/post are core: `phase.mode` = auto|pre|live|post; each phase has its own
   taglines, headline, default image, feature overrides. `?phase=` is for testing only.
6. Optional features off by default; when off they must not appear in the core flow.

## Check commands

- `node scripts/check-config.mjs` — schema + cross-checks (run before finishing any session)
- `node scripts/check-assets.mjs` — referenced assets exist
- `python3 -m http.server 8000` — local preview (modules need http://, not file://)

## Maps

- SPEC.md — requirements, non-goals, acceptance criteria, test matrix
- ARCHITECTURE.md — modules, data flow, render pipeline, rejected alternatives
- PLAN.md — milestones with definitions of done
- TASKS.md — T-0xx with model assignments; update status every session
- docs/MAINTENANCE.md — maintainer guide (config-only, web-editor workflow)
- PLAYBOOK.md — Felix's per-milestone session guide
- handoffs/ — one file per session: goal, checks run, open questions

## Session convention

Every work session ends by: (1) running the check commands, (2) writing a handoff file
(`handoffs/NNN-short-name.md` from `handoffs/_TEMPLATE.md`), (3) updating TASKS.md statuses. If the
config was touched, the check commands must pass before the session ends.

Assets are placeholders until Felix supplies the real 2027 set (logo SVG, WOFF2 fonts with license
confirmation, color values, mask PNGs from Figma, three photos).
