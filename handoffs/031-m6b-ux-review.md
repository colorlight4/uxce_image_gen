# Handoff 031 — M6b UX review: back towards the v0 look and feel

- **Task IDs:** T-068…T-077 (new), milestone M6b
- **Goal:** Compare the live generator with the 2026 v0 prototype, critique both, and plan a short
  iteration that gives the new generator the v0 layout and feel without losing any M1–M6 capability.
- **Model that did the work:** Opus (review only, no code changed)
- **Context files read:** CLAUDE.md, PLAN.md, SPEC.md R1/R2/R5–R10, config/2027.json, css/style.css,
  src/ui/format-picker.mjs, src/ui/step-download.mjs, src/ui/preview.mjs, src/ui/crop-control.mjs
- **Compared:** https://v0-ux-camp-europe-share-generator.vercel.app/ and
  https://colorlight4.github.io/uxce_image_gen/ at 1440×900 and 500×900, 2026-12-17

## Felix's brief

Get closer to v0 in layout and features. Delete nothing (hide or switch off instead, so things can
come back). Keep: "Share image", but as a secondary button; the privacy notes (nothing is stored or
uploaded); the download info.

## What v0 does well (keep these)

1. **Two columns on desktop.** Controls left, a large preview right. Every change is visible next to
   the control that made it (Proximity, Doherty: feedback where the eye is).
2. **One obvious primary action.** A full-width accent button with an icon, "Download Share Image".
   Nothing competes with it (Visual hierarchy, Von Restorff).
3. **Little chrome.** Title + one-line subtitle, three thumbnails, an upload drop zone, three
   tagline radios, the button. No format picker, no zoom, no grid lines (Hick, Prägnanz, H8).
4. **Brand presence.** Accent colour on the CTA and the selected state, rounded thumbnails with a
   centred check badge. It feels like UXcamp, not like a form.
5. **Compact taglines.** Plain radio rows instead of boxed cards; the list reads as one choice.

## What v0 gets wrong (don't copy these)

| # | Finding | Principle | Severity |
|---|---------|-----------|----------|
| V1 | At 500 px the page scrolls sideways and the left edge is cut off ("CE26 Share Poster Generator", "itched at") | H4, responsive basics | 3 |
| V2 | On phones the preview sits below the button, out of view. You pick a tagline and see nothing change | H1 visibility, Proximity | 3 |
| V3 | No privacy note at all | R5b/R9 trust | 2 |
| V4 | Download only; on iPhone a download lands in Files, not Photos, so posting to Instagram takes extra steps | Tesler, excise | 3 |
| V5 | "Share Poster Generator", "Live Preview": tool jargon, says nothing about the result | H2, R10 tone | 1 |

## Live generator: findings

| # | Finding | Principle | Severity | Fix (task) |
|---|---------|-----------|----------|------------|
| N1 | Single 40rem column on desktop: the preview is ~370 px wide on a 1440 px screen, controls are below the fold | Visual hierarchy, Fitts, H1 | 3 | Two columns ≥ 900 px, sticky preview right (T-071) |
| N2 | Order is Format → preview → Zoom → "1. Pick an image". The numbered steps start after three unnumbered controls, so the numbering lies about the flow | H4, mental model | 2 | Labels without numbers; format moves under the preview (T-069, T-073) |
| N3 | Format picker, zoom slider, grid caption and two privacy notes are all visible before the first choice. That is 7 things to read before step 1 | Hick, H8, Paradox of the active user | 3 | Hide what most people don't need (T-068, T-069) |
| N4 | Zoom slider shown for organizer photos, which are already composed by us | Excise, H8 | 2 | Crop controls only after an upload, behind a feature switch (T-068) |
| N5 | "Dashed lines: what your profile grid shows" + the dashed lines: useful to us, noise for most attendees | H8, H2 | 2 | `features.gridOverlay`, default off (T-068) |
| N6 | The CTA is a small black button at the very bottom; on iPhone it says "Share image" and the secondary says "Download instead" | Visual hierarchy, Fitts | 3 | Full-width accent CTA, hierarchy per Felix's decision (T-070) |
| N7 | Privacy note twice (top blockquote + upload step), styled like a quote | H8, Law of Similarity | 1 | Keep both texts, place them where the worry happens (T-073) |
| N8 | Default system look: grey 3 px borders everywhere, thumbnails and tagline cards styled the same as format buttons | Aesthetic-usability, Similarity | 2 | Visual pass from config tokens (T-072) |
| N9 | Format labels "Portrait 4:5 / Square 1:1 / Story 9:16" describe geometry, not use | H2 | 1 | "Post / Story" style labels with ratio as small text (T-069) |

Not findings: the placeholder colour blocks and the "UXcamp" badge in the preview are placeholder
assets (M7, T-041). Keep judging layout with them, but judge the look of the picture itself only
after the real masks arrive.

## Round 2 (second pass, 2026-12-17): clicked through the states

Round 1 judged the resting screen. This pass used the flow: format switch, tagline change, upload
path (from code), export states, story format on a phone-width window.

### New findings

| # | Finding | Principle | Severity | Fix |
|---|---------|-----------|----------|-----|
| R1 | **The picture's sentence is broken.** v0 reads "I'VE PITCHED AT → [UXcamp Europe 26 logo]": tagline and logo form one sentence. The new picture draws tagline + a headline "See you at UXcamp Europe 2027" + logo. Result: "I'll be pitching at / See you at UXcamp Europe 2027", and with the third tagline "See you at / See you at UXcamp Europe 2027". The same headline is also set for the post phase | Content: usable + true; Prägnanz | 3 | Decide the composition before M7. Recommended: v0's "tagline → logo". Needs `phases.*.headline` to be optional (schema: today required, minLength 4). Until then set the headline to plain "UXcamp Europe 2027" (config only) (T-075) |
| R2 | **An uploaded photo has no visible state.** After upload all three organizer radios are unchecked and the drop zone looks exactly as before. Nothing in the picker says "your photo is selected", and there is no "change" or "remove" | H1 status, H3 control, H6 | 3 | After upload the drop zone becomes a fourth selected tile: the user's photo, ✓ badge, label "Your photo", action "Change". Picking an organizer photo deselects it as today (T-076) |
| R3 | **Preview-first alone does not fix phones.** In story format the preview is ~680 px tall at phone width; the taglines sit ~900 px further down. Tap a tagline and the change happens off-screen, which is v0's problem V2 upside down | H1, Proximity, Doherty | 3 | Phones: preview sticks to the top while the controls scroll under it, capped at ~40vh (story gets narrower, not taller). Round 1's "preview first, ≤ 55vh" is replaced by this. Test on a small iPhone (T-071) |
| R4 | **The primary button changes its label on every tap elsewhere.** Each format/tagline/photo change flips it to a disabled "Preparing image…" for ~0.5 s. The most important control flickers while the user is looking at something else | H1 (wrong place), H4, Selective attention | 2 | Keep the label stable. While preparing: same label, `aria-disabled` + a small spinner inside the button; tap during prep waits and then runs (download) or shows the existing "try again in a moment" (share, activation rule) (T-070) |
| R5 | **Format switch under the preview (my round 1 advice) splits the controls** once the layout has two columns: three choices left, one on the right | Proximity, Common region | 2 | Format becomes the third choice in the controls column: "Format: Post · Story", between tagline and button. Same on phones (T-069, corrected) |
| R6 | **The ending is flat.** After export: "Done (412 KB). Check your downloads." and nothing else. The organizers' goal is posts with the hashtag | Peak-end rule | 2 | Success line: "Saved. Post it with #uxce27" + a "Copy hashtags" button (from `event.hashtags`, no new config). The full caption feature stays off (T-073) |
| R7 | "Sharepic" in the H1 is a German-English word; v0 said "share image" | H2 | 1 | "Make your UXcamp Europe 2027 share image". Felix's call |
| R8 | Thumbnails are cropped 4:3, the picture is portrait; visible labels "Sketching / Schedule / Audience" add text v0 didn't need | H8 | 1 | Square thumbnails, alt text kept, visible labels dropped (T-072) |

### Round 1 points I now change

- T-069: format switch goes into the controls column, not under the preview (R5).
- T-071: phones get a sticky, height-capped preview instead of plain "preview first" (R3).
- T-070: stable button label is part of the task (R4).
- Still stands: two columns on desktop, switches for grid lines and organizer crop, device-split
  button hierarchy, contrast rule, privacy and download info next to the button.

### Not verified in this pass

- A real upload and a real download were not run in the cloud browser (file dialogs); R2 and the
  export messages are read from src/ui/step-image.mjs and step-download.mjs.
- The sticky preview (R3) is a recommendation, not a tested layout. It needs the iPhone check.

## Round 3 (2026-12-17): light branding and legal

Felix: subtle notes on where the generator belongs, plus the legal links. Looked at
https://www.uxcampeurope.org/ (header, footer, /legal-notice, /privacy).

### Proposal (T-077, session 2)

1. **Header:** the UXcamp Europe logo from `brand.logo`, small, top left, linking to the website.
   No navigation. The H1 stays the page's main line.
2. **Footer, one quiet line:** "A tool by UXcamp Europe · uxcampeurope.org · Legal notice · Privacy
   policy". Normal links, AA contrast, 44 px tap height on phones.
3. **Belonging in the details:** page title "UXcamp Europe 2027 share image generator", meta
   description, `theme-color` from the accent, and a self-hosted link-preview image
   (og:image) so the URL looks right when it is posted in Slack or LinkedIn.
4. **Colour and type** come from the config tokens (T-072) and the real 2027 assets in M7. The
   website's 2027 look (olive/yellow tone, bold uppercase headings) is not hard-coded now.
5. **Config:** new optional block `site` with `homeUrl`, `legalNoticeUrl`, `privacyUrl`
   (**schema change**, the fourth). Missing link → that footer item is not rendered.

What I would not add: navigation, sponsor logos, social icons, a cookie banner (the generator sets
no cookies and loads nothing external, so there is nothing to consent to).

### Legal points for Felix and the managing directors (observations, not legal advice)

- The website's legal notice lists the profiles it also applies to. The generator's address is not
  on that list. Either add it there, or serve the generator from a uxcampeurope.org subdomain
  (the custom-domain decision SPEC leaves for launch). A subdomain is also the strongest
  "this belongs to UXcamp" signal.
- The privacy policy does not mention GitHub. GitHub Pages, as the host, receives each visitor's IP
  address. The generator's own note ("no uploads, no analytics, no trackers") stays true, but the
  policy should get a short paragraph on the generator's hosting.
- Optional one-liner in the upload zone: "Only use photos you are allowed to share."

## My vetoes and suggestions (round 1, see Round 2 for corrections)

1. **Share as secondary: partial veto.** On desktop, yes: Download is primary and Share is the
   small secondary (Safari on macOS and some desktop Chrome/Edge builds can share files, which is why "Share
   image" can show up as primary there today). On phones I recommend keeping the share sheet primary, labelled **"Save or share"**,
   because the iOS share sheet holds "Save Image" (to Photos) and Instagram. A plain download on
   iPhone lands in Files, which is the v0 problem V4. Download stays as the secondary there.
   Your call (decision card in the thread).
2. **Format picker: keep, but demote.** v0 had one format. I'd keep Portrait (default) + Story,
   switch Square off in config (`formats.square.enabled: false`, nothing deleted), and show the
   picker as a small two-option switch under the preview. If only one format is enabled, the picker
   disappears entirely (code change, T-069). So "v0 exactly" is then a one-line config edit.
3. **Don't copy the v0 mobile order.** Preview first on phones, capped at about half the screen
   height, then image, tagline, button. That fixes V2.
4. **Accent contrast.** The placeholder accent #FF4D2E with white text is 3.3:1. That fails AA for
   normal text (4.5:1) and only passes as large bold text (≥ 18.7 px bold, 3:1). Use ≥ 18.7 px bold
   on the CTA, or dark ink text on the accent (5.6:1). Recheck with the real brand colour in M7.
5. **One flow, no step numbers.** It is one screen, not a wizard. Headings "Choose a photo",
   "Choose a tagline", then the button. Phase hint ("Now showing: before the event") stays.
6. **Download info.** Under the CTA, one quiet line before export: "JPG · 1080 × 1350 · ready for
   Instagram and LinkedIn". After export the existing "Done (… KB). Check your downloads." stays.
7. **Privacy copy placement.** Upload note stays in the upload zone. The general note moves from the
   top blockquote to small print directly under the CTA ("Made on your device. Nothing is uploaded,
   no tracking, no location data in the file."). Same facts, said where people decide to export.
8. **Header from config.** H1 "Make your UXcamp Europe 2027 sharepic", subtitle from
   `event.dateLine`. No schema change.
9. **T-065 / T-066 (open from the M6 review).** Close both as "keep": Safari < 17 drops the whole
   `content: "✓" / ""` declaration, so the ✓ just disappears there and nothing leaks; no SPEC floor
   change. The T-066 focus rule stays because customTagline is off. Session 1 updates the two rows.

## Config-only vs code

| Change | How |
|--------|-----|
| Switch Square off, keep Portrait + Story | config only (`formats.square.enabled: false`) |
| Default format | config only (`defaultFormat`) |
| Optional features (name, role, caption …) stay off | config only (already off) |
| Hide format picker when one format is enabled | code (format-picker.mjs) |
| Grid overlay on/off | code + **schema change**: `features.gridOverlay` (default false) |
| Crop controls only for uploads | code + **schema change**: `features.organizerCrop` (default false) |
| Button hierarchy by device | code (step-download.mjs) |
| Two-column / preview-first layout, visual pass | code (index.html, css/style.css, main.mjs) |
| Accent from config into the UI | code (main.mjs sets CSS custom properties from `brand.colors`) |

Both schema additions are new optional booleans under `features` with default false. Flagged here
for Felix's OK; nothing existing changes meaning.

## Decisions (Felix, 2026-12-17, project thread)

1. Schema changes confirmed: `features.gridOverlay`, `features.organizerCrop`, optional
   `phases.*.headline`, and the optional `site` links block (session 2).
2. Buttons split by device: desktop Download primary + Share secondary; phones "Save or share"
   primary + Download secondary.
3. Picture = tagline + logo, no headline line. The way back must stay open: re-adding `headline`
   in the year config brings it back without code.
4. Only the Post format (portrait) for now: Square and Story switched off in config/2027.json, grid
   lines off. Everything must be manageable from the year's config JSON.
5. Title says "share image", not "sharepic".
6. Light branding + legal footer (T-077) approved.

Open, not blocking: legal notice/privacy policy additions and the subdomain question (Round 3).

## Suggested next step

- M6b session 1 (Sonnet): T-068, T-069, T-070, T-075, T-076, close T-065/T-066 as keep. Then session 2 (Sonnet): T-071…T-073; session 3 Felix + Opus (T-074).
