# 2026-12-28 · Canada visitors see the Canada path first · complete

- Branch `canada-default` from main 38ad4d8 (claim commit); client VS Code, model Claude Opus 5.5.
- Goal (owner): "make the canada pages come up by default for anyone who opens the site from canada." Acceptance: a visitor in Canada is pointed to the Canada and the border path from any page without losing the page they opened.
- Decision: no redirect and no IP lookup. Shared links and the U.S. map keep working, and no location data leaves the browser (no paid or third-party geolocation API).

## Changes
- `website/assets/site.js`: new region block before the welcome card. `window.CarenRegion` = `ca` when the time zone is a Canadian IANA zone (or `Canada/*`) or a browser language ends in `-CA`; `?region=ca|us` overrides and is kept in localStorage `caren-region`. In Canada: a banner under the header ("Visiting from Canada?", French when the browser language is French) linking to `learn.html#path-canada`, with "Not in Canada?" (sets `us`) and × (localStorage `caren-region-banner=off`). Hidden on admin, embed, offline, brief and class pages and on the two Canada lessons. The welcome card draws Canada and immigration-economy cards first until each has been seen.
- `website/learn.html`: Canada path first with a "Suggested for visitors in Canada" tag; a `#path-…` link now scrolls to the path once paths render.
- `website/assets/site.css`: `.region-bar`, `.path.for-you`.
- `website/privacy.html`: explains the time-zone check.
- `scripts/ci/check_pages.js`: adds `index.html?region=ca`, `learn.html?region=ca&showcard#path-canada`, then `search.html?region=us` to reset the shared profile.
- `README.md`: changelog line.

## Checks
Locally: `check_data.py` 0 errors, 0 warnings; `check_pages.js` all passed (incl. the new region pages, both widths). Also screenshots of index (1280) and learn (390) with `?region=ca` show the banner, a Canada card and the Canada path first.

## Next
None required. Possible: French titles and summaries for the two Canada lessons.
