# Handoff 012 — M2 fix: pinch anchor

- **Task IDs:** T-047, milestone M2 (fixes, session 1 of 2)
- **Goal:** Pinch zoom anchors on the finger midpoint inside the photo box, for every format.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/011 (finding 1, T-047), src/crop.mjs, src/ui/crop-control.mjs, src/crop.test.mjs

## Result

- **Changed files:** src/crop.mjs (new pure `pinchAnchor(mx, my, k, box, format)`), src/ui/crop-control.mjs
  (pinch calls it; pan/slider/keyboard untouched), src/crop.test.mjs, TASKS.md (T-047 done).
- **Checks run + output:** check-config → OK; check-assets → OK (10 files); all six `src/*.test.mjs` pass.
- **Acceptance criteria met:** both new tests pass, old crop tests pass; portrait anchor offset is 0
  (box y=0 h=1000, canvas 1350 → midpoint at box centre gives [0, 0]). MAX_SCALE still 4. Schema untouched.

## Decisions

- `pinchAnchor` takes the midpoint already minus canvas centre (CSS px) plus `k`, `box`, `format`; the
  centre subtraction stays in crop-control (needs the DOM). `crop-control` still reads
  `config.defaultFormat`; M3 (T-026) passes the active format instead.
- Drift test uses a 1.15× step loop and stops at the first step where zoomTo's clamp altered the result.

## Do-not-touch (next session)

- Pan/slider/keyboard paths in crop-control.mjs; config/schema.json.

## Open questions / risks

- Not verified on a device; the iPhone checklist is below. Per-format crop state is still M3.

## Suggested next step

- Session 2 of the M2 fixes (next T-04x item from handoff 011).
