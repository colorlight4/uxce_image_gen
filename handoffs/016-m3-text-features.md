# Handoff 016 — text features (T-029, part 1)

- **Task IDs:** T-029 (ownName, roleCompany, sessionTitle, customTagline); variants + caption left for session 4. Milestone M3, session 3 of 4.
- **Model:** Sonnet; resolveFeatures/buildScene tests: Haiku test-writer (diff reviewed).

## Result

- **Changed:** new src/ui/step-details.mjs (`buildDetails(features, state)` → label+input nodes, `[]` when none on); src/ui/step-tagline.mjs (custom radio + input, details appended, rebuilt on phase change using `resolveFeatures`); src/render.mjs (`buildScene` reads features, adds `texts.name/role/sessionTitle` only when on and non-empty; `renderScene` draws them with fitText; custom tagline); src/state.mjs (`texts: {}` in initial state; `phasePatch` resets crops only with an imageId swap); config/fixtures/all-features.json (all four on; name/role/sessionTitle boxes in portrait, square, story; story boxes y 1580, inside [250,1670]); tests.
- **Checks:** see end of session in the reply (check-config 2027 + fixture, check-assets, all tests).
- **Shipped config:** unchanged; no new DOM nodes, scene texts as before.

## Decisions

- maxlength: name 40, role 60, sessionTitle 90, custom tagline 80 (autofit handles the rest).
- Custom tagline = `taglineIndex -1` ("Write your own" radio, value -1). Empty/whitespace → tagline 0. Phase swap resets index to 0; typed texts are kept.
- Details live inside the step-2 fieldset (no separate DOM when off). Inputs rebuilt on phase swap (focus lost then; values kept in state.texts).
- Text trimmed in the scene only, not in state.
- Fixture lives in config/fixtures/ (not config/*.json) so nothing globs it; boxes placed at the top of portrait/square for room.
- No CSS added: inputs use browser defaults (styling out of scope).
- config/schema.json untouched.

## Open questions / risks

- Unstyled inputs; no 44px min-height on them yet.
- Not browser/device tested. Fixture boxes are not designed, only valid.
- Fake-DOM test covers show/hide on phase swap, not real focus/VoiceOver.

## Manual checklist (browser + iPhone)

1. Temporarily copy the fixture's `features` and the name/role/sessionTitle boxes into config/2027.json.
2. In portrait, square, story: type a long name, role, session title and a long custom tagline ("Write your own"); check autofit shrinks, nothing overflows its box, and the story safe zone holds.
3. Export each format; check dimensions (1080×1350, 1080×1080, 1080×1920).
4. VoiceOver (iPhone): each input is read with its label ("Your name (optional)", "Role / company (optional)", "Session title (optional)", "Your own tagline").
5. Revert config/2027.json; confirm no optional input or "Write your own" shows.
