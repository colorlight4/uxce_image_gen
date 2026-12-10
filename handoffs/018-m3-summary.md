# Handoff 018 — M3 summary (T-030)

- **Task IDs:** T-026..T-030 done; milestone M3. Files: 014, 015, 016, 017.
- **Checks (end of session 4):** check-config 2027 + fixture OK; check-assets OK; all 11 test files pass.

## PLAN.md M3 "Done when"

| Item | Status |
|---|---|
| Square + story render/export; format switch re-renders live | Logic verified: src/format.test.mjs, src/export.test.mjs (dimensions, switch). Visual output: **needs Felix's device check** |
| Story boxes respect 250px safe zone | Config check enforces it (check-config on 2027 + fixture). Visual check in render: **needs Felix's device check** |
| `phase.mode: auto` resolves by date | Verified: src/state.test.mjs (mocked dates, boundaries) and src/main.test.mjs (live swap) |
| Each optional feature on via config, UI appears/disappears without errors | Verified in fake-DOM tests: ownName/roleCompany/sessionTitle/customTagline in src/step-details.test.mjs; variants/caption in src/step-extras.test.mjs (also shipped config shows nothing). The "temporary local config edit" in a real browser: **needs Felix's device check** (checklists in 016, 017) |
| Handoff file + TASKS.md updated | Done (this file, 014–017; T-029/T-030 done) |

## Open for Felix / M3 review

- Real-browser/iPhone pass of the 016 + 017 checklists, then revert config/2027.json.
- Optional inputs are only unit-tested for DOM wiring, not for layout. Fixture boxes are placeholders, not design.
- schema.json was never changed in M3.

## Suggested next step

- M3 review (reviewer agent), then M4: T-031 share.
