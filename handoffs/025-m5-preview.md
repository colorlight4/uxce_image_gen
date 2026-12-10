# Handoff 025 — M5 preview page

- **Task:** T-035 (M5 session 3 of 4). Sonnet; previewCells tests by test-writer (Haiku).
- **Changed:** preview.html, src/preview-page.mjs, src/preview-cells.mjs (+ .test.mjs), css/style.css (small preview block, `main.wide`).
- **Checks:** check-config OK; check-assets OK; all src/*.test.mjs pass. Headless Chrome on http://localhost:8000/preview.html: 30 figures (portrait/square/story × 3 phases × 3 images + 3 upload cells), zero CSP messages, no error cards. Very long pre tagline → ellipsis in the 3 pre cells (reverted). Broken config (`phases` = string) → R4 banner, no grid (reverted). validate.yml already copies preview.html if present; preview-page.mjs is not a test file.
- **Not done:** Safari/Firefox, iPhone (waits for deploy), memory profile.

## Decisions
- previewCells lives in its own file (preview-cells.mjs) so tests can import it without running page code.
- Upload cell uses the first phase (`pre`); caption reads "portrait · pre · upload · longest tagline".
- Default variant only (no variant cells).
- Cells render sequentially; the placeholder bitmap is shared by all upload cells and never closed.
- No schema.json change.
