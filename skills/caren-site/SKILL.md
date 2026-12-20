---
name: caren-site
description: Check and change the CAREN Act website, data and Learn modules the same way CI does.
---

# CAREN Act site checks

These are the same checks `.github/workflows/checks.yml` runs on every pull request. Run them locally before pushing, or push a branch and read the CI result.

## Data, translations and narration

```sh
python scripts/ci/check_data.py
python scripts/i18n_extract.py es   # informational: missing Spanish strings
```

## Pages, JavaScript and accessibility (desktop and phone widths)

```sh
cd scripts/ci && npm install --no-save --silent axe-core@4.10.2 && cd ../..
python3 -m http.server 8765 &
node scripts/ci/check_pages.js http://localhost:8765/website/
```

## Adding a law or history source

Follow the standing rule in AGENTS.md: update `website/data/learn.json` first, then the README and context.md, then run the data check above.

## Data pipeline

`scripts/build_data.py` regenerates `website/data/`. The scheduled "Refresh map data" workflow runs it on Mondays and redeploys; don't hand-edit generated files.
