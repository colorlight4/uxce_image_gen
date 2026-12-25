# UXcamp Europe share image generator

Make your own share image for UXcamp Europe — pick a photo, pick a tagline, share it. Built for
attendees, not the organizing team.

**2027 event:** May 15–16, 2027 · Humboldt-Universität zu Berlin · #uxce27

- Static site, hosted on GitHub Pages. No backend, no uploads, no tracking — your photo never
  leaves your device (see the privacy note in the app).
- Maintainers: everything you change lives in `config/<year>.json` + `assets/<year>/`. Start with
  [docs/MAINTENANCE.md](docs/MAINTENANCE.md).
- Project docs: [SPEC.md](SPEC.md) · [ARCHITECTURE.md](ARCHITECTURE.md) · [PLAN.md](PLAN.md) ·
  [TASKS.md](TASKS.md) · [PLAYBOOK.md](PLAYBOOK.md)

## Check commands

```sh
node scripts/check-config.mjs   # validate config against schema + cross-checks
node scripts/check-assets.mjs  # referenced asset files exist
python3 -m http.server 8000    # local preview → http://localhost:8000
```
