# CAREN Act Federal Advocacy: Project Context

**Last updated:** 2026-12-20 (state, next steps and history moved out)

Project reference: goal, architecture, data, decisions and legal notes. Current state, next actions and claims are in [STATE.md](STATE.md); history is in [devlog/](devlog/); the workflow is in [AGENTS.md](AGENTS.md). The README holds the owner's how-tos.

## Goal

A public repository and advocacy site supporting a federal version of San Francisco's CAREN Act (Caution Against Racial and Exploitative Non-Emergencies, Police Code §637, Ordinance No. 219-20). The federal bill would prohibit knowingly causing police to contact someone with the specific intent to discriminate, with a private right of action. The draft sets a $1,000 minimum, $500 from the caller and $500 from the responding agency, plus fees.

## Where things are

- **Repo:** https://github.com/ProDataMan/CAREN-Act (public; owner ProDataMan; commits as ProDataMan <Antoine.Victor@ProDataMan.com>)
- **Site:** https://prodataman.github.io/CAREN-Act/website/ (GitHub Pages, `main`, repo root; the root `index.html` redirects)
- **Azure copy and API:** https://caren-act-server.calmpebble-c668572f.centralus.azurecontainerapps.io

## Architecture

- **Static site** in `website/`. The shared header, menu, footer and race-breakdown helper (`window.CarenRace`) live in `assets/site.js` and `site.css`.
  - `assets/api.js`: client for the Azure API. Same origin on Azure or localhost; otherwise the Azure URL plus a bearer token.
  - `assets/reps.js`: lawmaker lookup, used by `index.html`, `act.html` and `embed.html`.
  - `assets/learn.js`: `window.CarenLearn`. Handles the device ID (`localStorage` `caren-device`), local progress (`caren-learn`), syncing through `/api/learn/sync`, XP, levels and badges, plus shared UI (`ui.quiz`, `ui.timeline`, `ui.chip`, `ui.award`).
  - **Learn content:** all in `data/learn.json`. The server reads the same file to set XP, so the browser can't award itself XP.
- **Server** in `server/`: Node 22, Express, `mssql` with managed-identity auth, migrations in `src/migrations`.
  - **Endpoints:** health, volunteers (sign-up, coverage, admin), comments (saved for review; admin publish creates a GitHub issue), feedback, Learn (`/api/learn/sync`, `/api/learn/teams`), Google/Facebook OAuth.
  - **Migrations:** `001_initial` (users, sessions, volunteers) and `002_learn` (`learn_events`: `device_id` or `user_id`, `event_key`, `xp`, `state`). Signing in claims the device's rows and removes duplicates.
  - **Sessions:** a cookie on Azure; on GitHub Pages, a bearer token handed back as `#caren_token=` only to `CORS_ORIGINS`.
- **Azure:**
  - **Container App:** `caren-act-server` in RG `CARENAct` (centralus), env `caren-act-env`, 0–2 replicas, port 8080, system identity e184de7e-b9a5-41b6-9467-855ad5312ae4.
  - **Database:** `CAREN_Act` on `postgresdata.database.windows.net` (Azure SQL despite the name, RG `Ohana`), GP_S_Gen5 serverless on the free offer, auto-pause after 60 minutes, pauses when the free limit is used up.
  - **Ohana_Data:** Ohana's own database on the same server, untouched.
- **Deploy:** GHCR image `ghcr.io/prodataman/caren-act-server:<sha>` (public), then `az containerapp update --image` through OIDC.
  - **Identity:** app registration `ohana-belltown-github-deploy` (shared with Ohana_Belltown and No_Limit_Auto_Salon), with Contributor on `CARENAct`.
  - **Federated credentials:** `caren-act-main` (`repo:ProDataMan/CAREN-Act:ref:refs/heads/main`) and `caren-act-main-withid` (`repo:ProDataMan@9538094/CAREN-Act@1450580633:ref:refs/heads/main`). GitHub now sends the ID-based form.
- **Workflows:**
  - `deploy-server.yml`: push to server/website/docs, or a manual run.
  - `refresh-data.yml`: Mondays 09:17 UTC. Commits data, rebuilds Pages, and starts the deploy with `gh workflow run`, because pushes made with the workflow token don't trigger workflows.
  - `bill-comments.yml`: labels comments, merges accepted edits, stars the commenter and redeploys.
  - `laws-followup.yml`: daily 30-day reminders.
- **Data pipeline:** `scripts/build_data.py`.
  - The full run rebuilds everything.
  - Standalone runs: `cdc`, `wonder`, `calls`, `covenants`, `mwt`, `bjs`, `acs`. `acs` also refreshes the race columns in `counties.json` in place.
  - The newer builders fail soft and keep last week's manifest entry.
  - Score weights are in `PRIORITY_WEIGHTS`.

## Data files (website/data)

| File | Source / notes |
|---|---|
| counties.json | Gazetteer + ACS B03002 + EJI + MPV + FBI. Fields 0–14: fips, name, state, lat, lon, pop, pct_minority, pct_black, pct_hispanic, lynchings, police_killings, police_killings_black, race_hate_crimes, score, overlap. 15–18: pct_asian, pct_native, pct_pacific, pct_other_or_multiracial |
| districts.json | ACS B03002 for 437 CD119 (`5001900US`), 1,958 state senate (`610U900US`) and 4,873 state house (`620L900US`) districts. Entry: [pop, minority, black, hispanic, asian, native, pacific, other]. Keys match Census Geocoder GEOIDs |
| city_calls.json | Resident-initiated "suspicious person" calls, past 365 days. SF (data.sf.gov 2zdj-bwza), Seattle (33kz-ixgy; category includes vehicles and incidents), New Orleans (yearly "Calls for Service YYYY" datasets found through the Socrata catalog). Outcomes are bucketed per city. Points on a 0.005° grid, cells under 3 calls dropped. Nov 2026: SF 28,302 calls, 0.9% arrest/citation/report; Seattle 36,962, 24.0%; New Orleans 12,549, 8.9% (reports only) |
| lynchings_all_races.json | Monroe Work Today explore/data/s_1_3.txt. 5,027 victims; race codes grouped B/L/N/A/W/U; 36 unknown-county records kept but unmapped (lat null). CC BY-NC 4.0 |
| covenants.json | UMNLibraries/mp-us-racial-covenants GeoJSON via Git LFS media URLs, 13 counties, ~105k covenants in 0.0025° cells |
| bjs_contacts.json | PPCS 2020 tables 3 and 6. Threat or use of force: Black 4.3%, Hispanic 2.4%, White 1.5%, Asian 1.0%. Street stops ending in search or arrest: Black 14.2%, White 3.0% |
| police_killings.json, hate_crimes.json, redlining.json, zip_districts.json, cdc_deaths.json, cdc_wonder_states.json | As named. CDC WONDER exports are made by hand |
| contested_deaths.json, residual_ordinances.json | Curated and cited. Hand-edited |
| destroyed_communities.json | Curated, 34 places (Tulsa/Greenwood, Colfax, Wilmington, Elaine, Ocoee, Rosewood, Seneca Village, Bruce's Beach, Vanport, Katrina, urban renewal and highways, Chinese expulsions, gentrification). Map layer `destroyed`, colored by type: massacre, expulsion, flood, seized, renewal, gentrification. Hand-edited |
| justice_sites.json | 24 curated points for map layer `justice` (added 2026-11-29): prison farms and convict-leasing sites (`labor`), the 7 states that pay nothing for most prison work (`unpaid`, at capitals), states with 95–100% private prison occupancy guarantees in 2013 (`quota`), laws and lawsuits (`law`), and published sentencing findings (`court`), each with `label`, `sources` and `module`. Also used by county pages and search. Judges appear only where a published finding names them, with their response; no rankings of our own. Hand-edited |
| history_sites.json | 10 WRA incarceration camps and 16 major federal Indian boarding schools (of the 408 in the Interior report), with years. Map layer `history`. Hand-edited |
| learn.json | Learn content: modules, the Source detective quiz, quests and XP, levels and badges. Hand-edited. Section labels: `documented` / `debated` / `belief` |

## Decisions (and why)

- **No automated legal filings, class actions or messages on anyone's behalf.** Repeal is legislative, unenforced laws give no one standing to sue, and auto-sending or impersonation would be spam or fraud. People deliver every request themselves, and the site only drafts.
- **Contested deaths are presented as disputed, not as proven lynchings.** Only verified cases from reputable reporting are included.
- **No sending to the CDC WONDER API or ADL** to get around their blocks. Those exports are done by hand by volunteers.
- **Auto-mode limits:** Claude's auto mode is blocked from granting Azure permissions (federated credentials, role assignments, SQL grants, firewall rules). Those steps are written out for the owner to run.
- **Raw IDs stay out of the public repo:** no subscription or tenant IDs. Scripts look them up at runtime.
- **Comments go through GitHub issues** so moderation, history and editor approval stay in one place. The server posts on visitors' behalf only with a narrowly scoped token, validated and rate-limited.
- **Node instead of Vapor for the server:** no maintained SQL Server driver for Swift.
- **Race breakdowns:** groups largest first, stopping once the groups shown cover ≥50% of the people-of-color share or both Black and Hispanic are shown (user's rule).
- **Education content is labeled by evidence level, and modules are reviewed by an expert before publishing.** Religious or conspiracy stories (the Curse of Ham, race myths built on Enoch, "Planned Parenthood was founded to exterminate Black Americans") are explained and labeled as beliefs, next to what the record shows. One weak claim would discredit the documented ones.
- **Learn progress:** saved by an anonymous device ID by default. Google sign-in adds a profile that works across devices and a badge card (owner's choice). XP scales with how much a task matters, from 15 to 400. Quests use the honor system until they can be verified.
- **Learn is its own menu item**, and the History page links to its key modules (owner's choice).
- **Standing rule (owner):** whenever we find a new law or a new history source, update the Learn modules in `learn.json`, then the README and context.md.
- **Bill damages:** $500 from the caller plus $500 from the responding agency (user's structure).

## Key legal and data notes

- The SF CAREN Act is a local civil ordinance. Related state laws: Oregon (2019, $250 cap) and California AB 1775 (2020, criminal penalties).
- Formal sundown ordinances and most Jim Crow statutes have been repealed or struck down. Leftover "zombie" text is tracked only once verified.
- No national dataset of race-motivated 911 calls exists. The map shows proxies, and city outcome data is the closest direct evidence.
- The Census API needs a key, so the pipeline uses keyless bulk files. The Washington Post police-shootings data ended 2024-12-31, so the site uses Mapping Police Violence.
- The 120th Congress starts 2027-01-03, and several states redrew districts. The lookup uses 119th districts until then.
