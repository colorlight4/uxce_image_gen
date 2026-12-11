# Handoff 028 — M6 a11y audit (SPEC R8)

- **Task IDs:** T-038 (milestone M6, session 2 of 4)
- **Goal:** Audit the app against WCAG 2.2 AA and fix what code can fix.
- **Model that did the work:** Sonnet (no Haiku delegation: sweep and script were quicker inline)
- **Context files read:** CLAUDE.md, handoff 027, css/style.css, src/a11y.mjs, src/state.mjs, all src/ui/*.mjs, index.html

## Result

- **Changed files:** css/style.css, src/state.mjs, src/state.test.mjs, src/main.mjs, src/ui/{crop-control,preview,step-image,step-tagline}.mjs, TASKS.md
- **Checks:** check-config OK; check-assets OK (10 files); all src/*.test.mjs pass.

### Verdicts
1. **Keyboard — pass after fix.** Tab order: format radios (1 stop, arrows) → preview canvas (arrows pan, +/- zoom) → zoom slider → step 1 organizer radios (1 stop) → upload dropzone → step 2 tagline radios (1 stop) → custom-tagline input (only when "Write your own") → name/role/session inputs (if on) → step 3 Look radios (if on) → caption + alt textareas + Copy caption (if on) → Share/Download (disabled while preparing) → Download instead (share mode only). In-app fallback: notice link → Copy link → url-box (only after copy fails). Hidden steps/panels use `hidden` + `.step[hidden]{display:none}`; no hidden-but-focusable elements found. **Fixed:** canvas keydown swallowed Ctrl/Cmd +/- (browser zoom); now returns on ctrl/meta/alt. Tagline fieldset lost its wrong role=radiogroup (it also holds text inputs).
2. **Focus — pass after fix.** No `outline:none` anywhere. Added global `:focus-visible` 3px ring (slider, links, url-box were on browser default).
3. **Contrast — fixed.** Old failures: --line light 1.66, dark 1.89 (borders of inputs/choices/dropzone); error border #b00020 on dark 2.52; warn #b26a00 3.x–4.3. New tokens --line, --err, --warn (light+dark) in css only. Table after fixes (throwaway script, not committed):

| mode | pair | colors | ratio | min | |
|---|---|---|---|---|---|
| light | fg/bg text | #141414 on #ffffff | 18.42 | ≥4.5 | pass |
| light | muted/bg text | #555555 on #ffffff | 7.46 | ≥4.5 | pass |
| light | btn text bg/fg | #ffffff on #141414 | 18.42 | ≥4.5 | pass |
| light | line/bg border (inputs, unchecked choices, dropzone) | #767676 on #ffffff | 4.54 | ≥3 | pass |
| light | fg/bg border (.btn-secondary,.url-box) | #141414 on #ffffff | 18.42 | ≥3 | pass |
| light | focus/bg ring | #0b57d0 on #ffffff | 6.39 | ≥3 | pass |
| light | err/bg border | #b00020 on #ffffff | 7.33 | ≥3 | pass |
| light | warn/bg border | #8a5200 on #ffffff | 6.39 | ≥3 | pass |
| light | checked fg vs unchecked line | #141414 on #767676 | 4.06 | ≥3 | pass |
| dark | fg/bg text | #f4f4f4 on #141414 | 16.75 | ≥4.5 | pass |
| dark | muted/bg text | #b5b5b5 on #141414 | 8.98 | ≥4.5 | pass |
| dark | btn text bg/fg | #141414 on #f4f4f4 | 16.75 | ≥4.5 | pass |
| dark | line/bg border (inputs, unchecked choices, dropzone) | #8a8a8a on #141414 | 5.34 | ≥3 | pass |
| dark | fg/bg border (.btn-secondary,.url-box) | #f4f4f4 on #141414 | 16.75 | ≥3 | pass |
| dark | focus/bg ring | #8ab4f8 on #141414 | 8.74 | ≥3 | pass |
| dark | err/bg border | #ff6b81 on #141414 | 6.73 | ≥3 | pass |
| dark | warn/bg border | #f0a030 on #141414 | 8.58 | ≥3 | pass |
| dark | checked fg vs unchecked line | #f4f4f4 on #8a8a8a | 3.14 | ≥3 | pass |

   Not covered: brand colors drawn into the canvas (config, out of scope); disabled button (exempt).
4. **Targets — pass after fix.** .btn, .url-box, .choice, .choice-text, dropzone, zoom slider, inputs/textareas all min-height 44px. Inline notice link was ~24px: now inline-block, line-height 44px. The phase-hint chip is not interactive. Fallback panel has no links, only the Copy button (44px).
5. **Reduced motion — pass.** No scroll-behavior or scrollIntoView exists in css/src; added scroll-behavior:auto to the reduced-motion rule as a guard.
6. **Live region — pass after fix.** Phase text now "Now showing: during the event." (pre/live/post words); test updated. Font-fallback notice had role=status AND announce() (double): role removed. Format, upload result/error, caption copy: once via announce(). Export result/errors: own role=status / role=alert paragraphs (T-052c decision), once each.
7. **Semantics — pass after fix.** One h1. Steps 1 and 2 were legends only (step 3 was an h2): now h2 inside legend, so heading nav finds 1→2→3. Alt from config, labels present, lang=en. Canvas role=img, label now "Preview, <format> format: <tagline> <headline>".

## Decisions

- Left export msg/alert as separate regions (not routed through announce()) per T-052c; SPEC says one polite region for the rest. Flag if you want literal single region.
- Selected-state ✓ extended from format picker to all .choice-text (selection not by colour alone). Image thumbnails still indicate selection by border colour only (4.06 light / 3.14 dark vs unchecked).
- No new T-062+ rows.

## Do-not-touch (next session)

- config/schema.json; CSP / external requests unchanged.

## Open questions / risks

- Not browser-verified: h2-inside-legend rendering, :focus-visible look, dark mode.
- announce() repeats of the identical string may not re-announce in some SRs.
- If the phase changes, the tagline fieldset is rebuilt and focus inside it is lost.

## Suggested next step

- Session 3: device round + VoiceOver.
