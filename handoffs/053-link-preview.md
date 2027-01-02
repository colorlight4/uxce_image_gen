# Handoff 053 — Link preview (share image and description)

- **Task IDs:** T-127 (link preview), milestone M6c
- **Goal:** a posted link to the generator shows a picture, a title and a description.
- **Model that did the work:** Opus
- **Context files read:** CLAUDE.md, index.html, scripts/build-site.sh, .github/workflows/validate.yml, docs/MAINTENANCE.md, TASKS.md, handoffs/052

## Result

- **Changed files:** index.html, scripts/build-site.sh, scripts/check-assets.mjs, .github/workflows/validate.yml, src/build-site.test.mjs, docs/MAINTENANCE.md, assets/2027/share.jpg (new), TASKS.md
- index.html holds the texts. `build-site.sh` takes the page address as 4th argument and adds `og:url` and `og:image` (link previews need full addresses and do not run JavaScript).
- The workflow passes `base_url` from `actions/configure-pages`; `/dev/` gets its own address.
- **Checks run + output:** check-config → OK; check-assets → OK (11 files); all `src/*.test.mjs` pass; the build also passes without share.jpg.
- **Acceptance criteria met:** not a PLAN.md item. Not done: the workflow itself and a real preview (Slack, LinkedIn) need a push.

## Decisions

- Picture and texts approved by Felix, 2027-01-02.
- Address from the Pages settings, not from the config: no schema change, and a new domain needs only one more deploy.
- The picture is found by its name (`assets/<year>/share.jpg`), no config entry. Missing = preview without a picture, the deploy is not blocked.

## Do-not-touch (next session)

- Keep `twitter:card` and the og texts in index.html, not in JavaScript.

## Open questions / risks

- The picture uses the interim logo; redo it with the final one (T-041).
- LinkedIn and others remember old previews for days; LinkedIn's Post Inspector fetches a fresh one.

## Suggested next step

- After the push: paste the `/dev/` link into Slack or the LinkedIn Post Inspector.
