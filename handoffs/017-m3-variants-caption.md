# Handoff 017 — variants + caption (T-029, part 2)

- **Task IDs:** T-029 done. Milestone M3, session 4 of 4.
- **Model:** Sonnet; fillCaption tests: Haiku test-writer (diff reviewed, output checked).

## Result

- **New:** src/caption.mjs (`fillCaption` pure, `buildCaption(config, state)` → {text, alt}); src/ui/step-extras.mjs (`buildLook`, `buildCaptionBlock`); tests src/caption.test.mjs (Haiku), src/step-extras.test.mjs.
- **Changed:** src/render.mjs (`buildScene` applies colorOverrides + maskOverrides[format]); src/state.mjs (`variant` = first id); src/ui/step-download.mjs (Look + caption above button); css/style.css (44px inputs, focus ring); src/export.test.mjs (DOM stub gained replaceChildren/querySelectorAll); fixture (variants + caption on; "dark" variant: paper/ink swap, portrait mask → story.png).
- **Shipped config / schema:** unchanged. With shipped config both containers are empty and hidden: no Look/caption nodes, scene colours identical (tested).

## Decisions

- Alt text = chosen photo's `alt`; uploads → exactly "Your own photo".
- Variant feature off, or unknown id → first variant. Look shows only when on and >1 variants. Variant is untouched by `phasePatch`, so it survives phase swaps and format switches.
- Caption: `{hashtags}` = `event.hashtags`, each with one leading `#` (existing `#` stripped), space-joined. Tagline comes from `buildScene().texts.tagline`, so custom tagline works the same as on the image. Unknown placeholders stay as written.
- Caption/alt are readonly `<textarea>`s (selectable on iOS). Copy failure/no clipboard API → select the text and announce "Caption selected. Copy it manually."
- Look/caption containers are always in the DOM but empty + `hidden` when off (they follow phase feature overrides live). Extra `[hidden]` CSS rule added, because `.step`/`.caption-block` set display:flex.
- Styling reuses `.btn`/`.choice-text`/focus ring; text inputs get 44px min-height + same ring. No new design.

## Open questions / risks

- Not browser/device tested. `main.mjs` still sets `--c-*` CSS vars from base colours (variants affect the canvas only; nothing in CSS uses them yet).
- Variant mask override fixture reuses story.png for portrait; only valid, not designed.
- Only the Look change calls `preview` via the existing state subscription; verify the preview re-renders on the device.

## Manual checklist (browser + iPhone)

1. Temporarily copy the fixture's `features`, `brand.variants` and the name/role/sessionTitle boxes into config/2027.json.
2. Switch the look in portrait, square, story: colours change everywhere, portrait mask differs, square/story keep the default mask; look stays after switching formats.
3. Copy the caption, paste into Notes on iPhone; with a custom tagline active, it shows in the caption.
4. VoiceOver reads "Caption copied." after the button.
5. Check Look radios, inputs and Copy button are comfortable by thumb (44px).
6. Revert config/2027.json; confirm the plain three-step flow (no Look, no caption, no optional inputs).
