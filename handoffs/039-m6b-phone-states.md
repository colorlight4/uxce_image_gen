# Handoff 039 — phone layout and page states in the 037 look

- **Task IDs:** T-083 (phone layout), T-084 (page states), milestone M6b
- **Goal:** on a phone the whole tool fits the first screen with the button in thumb reach, and the page states look right in the 037 style, light and dark.
- **Model that did the work:** Sonnet (second half, after the first Sonnet run hit the weekly limit); Haiku did the 3 small edits. Claude (project thread) checked the rendering.
- **Context files read:** handoffs/038, 037 review + sketch, css/style.css, src/ui/step-download.mjs, src/ui/site.mjs

## Result

- **Changed files:** css/style.css, index.html (`viewport-fit=cover`), src/ui/site.mjs (`span.header-meta` with `event.dateLine`), src/ui/step-download.mjs (`div.cta-bar` around button + message + error card; `--bar-h` kept in sync by a ResizeObserver; `scrollIntoView` of "Copy hashtags" after a save), src/ui/step-image.mjs (upload input name follows the state), src/site.test.mjs, src/step-image.test.mjs, TASKS.md (T-083, T-084).
- **Checks run + output:** check-config OK, check-assets OK (12 files), all 22 `src/*.test.mjs` pass. No change in render.mjs, config/, assets/, schema.
- **How it was looked at:** the working tree is not deployed and the pane cannot open localhost, so the new CSS and the 3 markup changes were injected into the live page (m6b 2c) and photographed. This is a close approximation, not the real build: look again after the push.
- **What was seen (light unless noted):**
  - 390×700: header row (logo left, date right), picture on a grey stage 259px high, four photo tiles in one row ("Your photo" as the fourth), three taglines, the ink button in the bottom bar. All on the first screen, no scrolling, no horizontal scroll.
  - 390×700 after scrolling to the end with a result message and an error card shown: the bar grows to 168px, `--bar-h` follows, the footer ends exactly above the bar, nothing hidden.
  - 360×640 dark: bar at the bottom, stage dark grey, rows readable. The third tagline sits partly under the bar until you scroll (the first-screen criterion only applies to 390×700).
  - 700×390 landscape: no fixed bar, button in the flow, only the picture pinned. Photo tiles were huge here (fixed below, see Decisions).
  - 768×1024: one 30rem column centred, bar content aligned to it, tiles 104px.
  - Uploaded state (simulated): thumbnail with ring and "Change", zoom slider inside the stage, `--pin-extra` 52px.
  - Format picker (simulated with three formats): segmented control on a grey track, selected segment white with a hairline and ✓.
  - 1440×900 dark: page is exactly 900px, nothing scrolls, unchanged from 038.
- **Acceptance criteria met:** all in the prompt except those needing a real device (see open questions).

## Decisions

- Header date comes from `event.dateLine`; the H1 stays for screen readers on phones, the subtitle is hidden because the header carries the date.
- The bar is `position: fixed` only below 900px and at least 560px high; elsewhere `.cta-bar` is `display: contents`, and `order` rules keep button, Share, message, rest in the old order on desktop.
- Message and error card live inside the bar above the button (`column-reverse`), so feedback to a tap on the fixed button is never below the fold.
- Added after looking: photo tiles are capped at 6.5rem (they were 165px tall on a 700px wide phone); on phones and tablets `#steps` is capped at 30rem and centred, and the bar content follows that width; `#steps` has 1rem top padding so the first legend does not touch the stage.
- Upload input name: "Upload your own photo" idle, "Your photo, selected. Change photo" after an upload.

## Do-not-touch (next session)

- The desktop block (min-width 900px) from 038 and the T-079 `svh` pin logic: both verified again here.

## Open questions / risks

- Not checked on a device: iPhone Safari with the moving toolbar (fixed bar + `backdrop-filter` + `env(safe-area-inset-bottom)`), the Instagram/LinkedIn in-app browsers, VoiceOver on the radio rows (`display: contents` on the photo group) and the hidden-while-empty message. These are the first things for Felix's iPhone round.
- Only the 4:5 format exists in the default config, so the format picker was seen only in a simulation; switch on square and story in a local config copy to see the real one.
- The footer wraps to two rows on phones (about 104px) and sits ~50px below the privacy line. LOW, left as is.
- `--bar-h` is written from JS; if JS fails the CSS fallback `80px + inset` is used.

## Suggested next step

- Felix pushes, then iPhone round on the live site (light + dark, upload a photo, tap Download, VoiceOver). Then the Opus review (handoff 034) covering T-068 to T-084.
