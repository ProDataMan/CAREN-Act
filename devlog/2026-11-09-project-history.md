# 2026-11-09 · Project history and state snapshot · moved from context.md

Moved verbatim on 2026-12-20 when the repo adopted the shared handoff layout. Current state now lives in STATE.md on main.

## Snapshot: Current state (2026-11-09)

| Area | State |
|---|---|
| GitHub Pages | Live |
| Azure | Live, deployed for commit c359e78 (Learn). `/api/health`: `comments true`, `google true`, `facebook false`. Migration 002 applied, and `/api/learn/sync` tested live |
| Workflows | All four pushed. Deploy succeeds. Refresh run tested by hand on 2026-11-09 |
| Comments | Since 2026-11-29 bill comments are saved in SQL (`bill_comments`, migration 007) and published to GitHub by an editor from `admin.html#billComments` (uses `GITHUB_TOKEN`, connected 2026-11-09). `/api/health`: `comments` = database configured, `publish` = token present |
| Feedback | Since 2026-11-29: `feedback` table (migration 007), `POST /api/feedback`, admin review at `admin.html#feedback`. Widget in `site.js` on every page with `#siteHeader` |
| Google sign-in | Connected (2026-11-09). Not tested end to end yet |
| Facebook sign-in | Not started |
| Content | 0 GitHub issues: no comments, old-law reports, volunteers or cases yet. 0 volunteer sign-ups in SQL |
| Learn | Live. Hub `learn.html`, renderer `module.html`, teach-in kits `teach.html`, content `data/learn.json`. 53 modules, all written (status `draft` until reviewed). Added 2026-12-06: inventors (after culture); white-flight (after place), taxes (after banking), redistricting (after voting), presidents-early and presidents-modern (before lawmaking). Added 2026-11-29: prison-labor (after incarceration). Added 2026-11-11: rights, lawmaking, sovereignty, housing-today, enforcement, reparations, global-freedom. Order: before-race, columbus, colonizers, afro-latino, conquest, slavery-law, reconstruction, black-towns, faith, christian-nationalism, veterans, science, health, borders, place, destroyed, schools, wealth, labor, banking, environment, voting, incarceration, prison-labor, policing, courts, surveillance, technology, media, many-targets, women, culture, inventors, lgbtq, systemic, evidence, twenty-twenties, performance, world, movements, path-forward. 48 quests, 13 badges, `threeThings`, `readingList`. Labels: documented, debated, belief, plan. Not reviewed by a historian yet; recruiting through `history-reviewer` |
| Outreach | Letters to JULIAN and LDF drafted (kept out of the repo), not sent |


## History (condensed)

- **2026-11-08:**
  - **Foundation:** repo, README, original SF PDF (from sfbos.org), history page, GitHub Pages.
  - **Map on live data:** EJI, MPV, FBI, ACS, HOLC, segregation states, residual ordinances, allies (House and Senate Judiciary members, Rep. Janelle Bynum, Sup. Shamann Walton), priority score and heat map.
  - **Draft bill:** in `bill.json`, with public per-paragraph comments through GitHub issues, word diffs, editor acceptance and gold stars.
  - **Lawmaker lookup:** Census Geocoder, ZIP fallback, letter for each member.
  - **Contested deaths page:** 5 verified cases, CDC charts, CDC WONDER volunteer export guide.
  - **Old laws tracker:** issue form, statuses, generated repeal drafts, 30-day follow-up.
  - **Shared design:** nav and mobile menu.
  - **Volunteer recruitment:** private Azure SQL sign-up, admin page, privacy page.
  - **Azure deployment:** following Ohana_Belltown's process.
  - **GitHub Pages ↔ Azure:** CORS and bearer-token sign-in.
  - **Take action features:** call scripts, personal story, state and local letters, county share cards, embed widget.
  - **Recommended data sources added:** district demographics, city 911 outcomes, Monroe Work Today, Mapping Prejudice, BJS.
- **2026-11-09:**
  - **Workflows and deploy:** the owner added the `workflow` and `write:packages` scopes, the workflows were pushed, and the ID-based federated credential fixed the deploy (AADSTS700213).
  - **Comments:** found that none had ever been posted (GitHub's Create step), and added `POST /api/comments` with a clearer fallback.
  - **County page:** "Use my location", plus the fuller race breakdown, with Asian, Native, Pacific and other shares added to the county and district data.
  - **Heat map:** explainer on the map page with example views, `?at=` support, `?layers=` made exact, and worked score examples on the data page.
  - **Workflow fixes:** the refresh and comment workflows now redeploy Azure after their commits, and the covenant listing uses the workflow token.
  - **Education plan:** `docs/education-plan.md` drafted (systemic racism history, map history layers, gamified quests).
  - **Learn built:**
    - hub and module pages;
    - modules 1, 5, 8 and 10 drafted, with timelines, quizzes and sources;
    - the Source detective quiz, 12 quests, 6 levels and 9 badges;
    - progress saved by device ID with an optional profile, plus state teams;
    - the history-reviewer volunteer role, History page links, and privacy policy updates.
- **2026-11-10:**
  - **New module "Burned, flooded and taken":**
    - Greenwood/Black Wall Street in detail (2001 commission, 2024 grave identification and dismissed lawsuit, 2025 DOJ report);
    - other massacres;
    - expulsions and seizures (Forsyth, Seneca Village, Bruce's Beach, Chavez Ravine, Black farmland);
    - floods (Oscarville/Lake Lanier, 1927, Vanport, Katrina);
    - urban renewal and highways;
    - gentrification, labeled debated.
  - **Data:** `destroyed_communities.json`, with its map layer and a Tulsa example view.
  - **Quests:** "Uncover local history" (60 XP, crowdsources new places).
  - **Proposed modules** added to `docs/education-plan.md`.
  - **Six more modules:** black-towns, wealth, voting, incarceration, many-targets (Latino, Asian, Native) and performance (audit studies, achievement, the inferiority myth). Modules were reordered roughly by time.
  - **Quests and badges:** 26 new quests in community, pro bono and build-wealth categories, plus advocacy (register voters, poll worker, op-ed, fair hiring, run for office); 4 new badges; "three things everyone should know".
  - **The six outlines are now full modules:** conquest, slavery-law, reconstruction, borders, place, world. New quests: `whose-land` and `check-deed`.
  - **More modules:** columbus, colonizers, systemic, evidence, banking, courts.
    - **The Columbus module** presents his journal ("none of them black"), the 1498 Guinea-canoes passage, Peter Martyr, al-ʿUmarī and Van Sertima. Pre-Columbian African contact is labeled *debated*; "African villages already there" is labeled *belief or myth*.
  - **Stories** (`stories.html`): submission with consent, an elder interview guide, and links to archives.
    - **Database:** migration `003_stories`.
    - **API:** `/api/stories`; admin review on `admin.html`.
    - **Quests:** `share-story`, and `oral-history` now links here. Both are awarded on submission.
    - "Stories" added to the nav.
  - **County story** (`county.html#town`): builds a county's local history from all the datasets.
    - Monroe Work Today matched by "County, ST"; covenants by jurisdiction; contested deaths by county.
    - Destroyed communities, sites, old laws and redlining cities by distance from the county center.
    - New `redlining_cities.json` (city grade counts plus centers), written by `write_redlining_cities` in `build_redlining`.
  - **2026-12-06, Opportunity Atlas and historical census:** recommended sources the owner approved.
    - **Built:** `build_opportunity()` in `scripts/build_data.py` (standalone key `opportunity`, also in the weekly refresh with keep-last-week fallback) reads Opportunity Insights' `county_outcomes_simple.csv` and writes `data/opportunity.json` (fips, kfr all/black/white/hispanic ×100, jail black/white %, counts; race cells suppressed under 100 children). Map layer `opportunity` (choropleth of Black children's rank, legend, popup with white comparison and 2010 incarceration), county card "Where children get ahead", Data page row, page test `index.html?layers=opportunity`.
    - **Not built yet: historical census (white flight by county, 1970–2020).** api.census.gov now redirects unauthenticated requests, and 1970–1990 county race data needs NHGIS. Needs the owner to create a free Census API key and/or NHGIS API key and store it as a repo secret (e.g. `CENSUS_API_KEY`, `NHGIS_API_KEY`).
  - **2026-12-06, Government path:** the owner approved the government section with every president (not Trump only).
    - **Lessons:** `redistricting` (Gomillion, Reynolds, Gingles, Shaw, Rucho, Alexander 2024 debated, Milligan, Callais April 29 2026, Louisiana's May 29 2026 map, the 2025–26 map war incl. Missouri's repeal on Nov 3 2026, prison gerrymandering); `taxes` (Jim Crow double taxation and Rosenwald, assessment gap, Detroit $600M, heirs' property, D.C. tax liens, deductions debated, IRS audits 2.9–4.7x, Opportunity Zones debated); `white-flight` (Great Migration, Boustan 2.7, Milliken, D.C. 71%→41%, Black suburbanization 54%, displacement debated); `presidents-early` (enslavers, antebellum, Lincoln debated, Reconstruction, 1877–1933, Wilson quote myth, FDR); `presidents-modern` (Truman to Biden; Trump in three sections: documented actions and words, reported-and-denied, second term; plus a belief section on overstated claims about LBJ, Trump and Lincoln). Judgments of whether a president "is racist" are left to the reader.
    - **Also:** path `government` (also added presidents-modern to skeptics), quests draw-the-lines, check-assessment, your-city-change, presidents-record; Spanish titles; 10 featured flash cards; fact checks callais, map-war (open), irs-audits, rosenwald-share (open), dc-black-share, obama-deportations (open), trump-o-donnell (open); dei-orders and disparate-impact-eo now verified. Links checked; edbuild.org is dead, so its report uses the Internet Archive.
  - **2026-12-06, spoken intros:** the owner asked for an introductory podcast for every section and lesson.
    - **Built:** `scripts/intros.py` writes a one-minute script for every lesson (title, intro, section headings, minutes, quest) and path (description, lesson list) from `learn.json`, plus 17 page scripts from `data/intros_pages.json`; records both voices with Piper; uploads to Blob `audio/en/intro/<key>.<voice>.<hash>.mp3`; writes `audio/en/intros.json` (urls, durations, transcript, text sha). Saves after each recording so a failed run resumes. Local mp3s gitignored (`website/audio/en/intro/`).
    - **Site:** `assets/site.js` adds "Listen to an introduction (m:ss)" plus a transcript under the first h1 (lesson pages use the lesson intro), and plays any `[data-intro=key]` button (Path intro on learn.html). The welcome flash card's Listen plays the lesson intro.
    - **Podcast:** `scripts/podcast.py` builds `en-intros-female.xml` / `en-intros-male.xml` ("Federal CAREN Act: Start Here"; pages, then paths, then lessons) and lists them in `feeds.json`.
    - **CI:** `check_data.py` fails if any lesson, path or page intro is missing a voice or its text sha differs. Spanish intros not made yet.
  - **2026-12-06, flash cards:** the owner asked for Black history flash cards like a commercial deck, a menu link, and a card popup on each visit linking to the lesson and a podcast.
    - **Built:** `flashcards.html` (menu: Flash cards), `scripts/build_flashcards.py` → `data/flashcards.json` (all cards) and `data/flashcards_featured.json` (featured only, loaded by every page). Featured cards are hand-written in `data/cards_featured.json` with `m` (lesson id) and `s` (exact section heading; the build fails if it no longer exists). Auto cards: every timeline entry (Dates) and quiz question. Automatic myth cards from belief sections read poorly, so myths are hand-written instead.
    - **Welcome card:** `assets/site.js` shows one featured card on the first page of each browser session (sessionStorage `caren-card-shown`; rotation via localStorage `caren-cards-seen`; off with `caren-cards-pop=off`). Skipped on flashcards, admin, embed, offline, brief and class pages, in Spanish (cards are English only), and under automation unless `?showcard`. Listen plays the lesson intro from `audio/en/intros.json`, or opens the lesson narration if none.
    - **Also:** a 🃏 Flash cards link on every lesson, CI staleness check in `check_data.py`, page tests for `flashcards.html` and `learn.html?showcard`.
  - **2026-12-06, Black inventors and scientists:** the owner asked for a section on Black inventors and scientists.
    - **New lesson `inventors` (num 37, after culture):** the 1858 Attorney General ruling (Stuart and Ned), Benjamin Montgomery and the 1861 Confederate patent law, Thomas Jennings, Henry Baker's lists; Rillieux, McCoy, Latimer, Woods, Goode, Walker; Morgan and Frederick McKinley Jones; Banneker, Daniel Hale Williams, Alice Ball, Percy Julian, Charles Drew, Carver; the Langley computers, Carruthers, Jemison, Jerry Lawson, Mark Dean, Marian Croak, Patricia Bath, Kizzmekia Corbett, Lonnie Johnson; why there were not more (Cook 2014, "lost Einsteins" 2019, Pew 2021, Howard R1 2025).
    - **Belief/myth section:** Morgan did not invent the traffic light, Carver did not invent peanut butter, Drew was not refused care, Latimer did not invent the light bulb, and "first" claims are uncertain because patents did not record race.
    - **Also:** quest `check-a-list`, added to the black-history and teachers paths, a link from the Performance lesson (re-narrated), Spanish title and summary, 6 fact checks (2 open: Montgomery application dates; Jennings/Goode "firsts"). Narrated in both voices, synced, podcast rebuilt.
  - **2026-11-29, feedback everywhere:** the owner asked whether there was an easy, visible way to give feedback and suggest topics. There wasn't: no feedback link in the header or footer, none on written lessons (the only one showed on outline lessons), and every route was a public GitHub issue.
    - **Built:** a Feedback button (fixed bottom left) and footer button on every page, opening a `<dialog>` form (kinds: correction, topic, update, map, site, press, privacy, other; message, source, name, email, honeypot). Context comes from `window.CarenFeedbackContext` (set by `module.html`) and `data-feedback`, `data-kind`, `data-module` and `data-section` attributes.
    - **Entry points:** "Suggest an edit to this section" on every lesson section, a "Report an error" callout at the end of each lesson, "Suggest a topic" and "Suggest an update" on Learn, and private alternatives on the review, press, privacy (deletion requests are no longer public), county, teach, deaths and laws pages. The deaths and laws GitHub forms remain for structured reports.
    - **Server:** migration 007 (`feedback`, `bill_comments`). `/api/comments` now saves to SQL instead of creating an issue; the admin publish (`PATCH /api/admin/bill-comments/:id` with status published) creates the issue, so `bill-comments.yml` still handles labels, accepted edits and stars. The bill page shows the poster's own comment as "Awaiting review" (local storage, 60 days).
    - **Admin:** renamed Campaign Admin; Feedback and Bill comments sections. Fixed a duplicate `id="usage"` that made the usage report overwrite its heading.
    - **Also:** Spanish strings, privacy page updated, axe target-size fix (inline buttons 24px), and tests: form opened from a lesson section, empty-message error, and the GitHub fallback with the server down.
  - **2026-11-29, prison labor, private prisons and the 26-versus-2 case:** the owner asked about a case where a Black defendant got 26 years and a white defendant 2, about mapping judges with the worst bias, Southern prison labor and private prisons, and a claim that Georgia made homelessness a felony with prisoners picking cotton.
    - **The case:** Lamar Lloyd (26 years, 2010) and Chase Legleitner (about 2 years, 2011), Martin County, Florida, Judge Sherwood Bauer Jr., both 138 points. Added to the Courts lesson's "Bias on the Bench" section with the prosecutor's cooperation explanation and PolitiFact's "Mostly True" rating; re-narrated.
    - **Judges:** not ranked by us (fairness and defamation risk, and the Herald-Tribune's method is disputed). The `justice` map layer shows published findings by place, naming a judge only where a published source did, with the judge's response. To add more judges, first read the original Herald-Tribune pages (not retrieved; paywalled).
    - **New lesson `prison-labor`:** convict leasing (Banner mine 1911, Sugar Land 95), Angola, Parchman, Cummins; the ACLU 2022 unpaid states; the Angola farm line suit (May 2026: no permanent relief under Parker v. Hooper); Alabama's Council v. Ivey (allegations); private prisons (8% of prisoners, 2013 occupancy guarantees, Louisiana per diem, Dippel and Poyker, labeled debated); and a belief/myth section on Georgia.
    - **Georgia:** no felony for homelessness. SB 62 (2023; text read) bars local non-enforcement policies on camping bans; HB 295 (signed May 2026) lets property owners file claims. No evidence of a cotton-picking program.
    - **Also:** new quest `prison-wages`, added to the black-history and skeptics paths, a Spanish title and summary, a map tour link, a county page card, search entries, and 7 fact checks (1 open: the private-prison share and Louisiana per diem).
  - **2026-11-29, sentencing research:** the owner asked about sentencing gaps for defendants with equal criminal history.
    - **Courts lesson updated:** charges and sentences (USSC 2017 and 2023, Rehavi and Starr, Massachusetts 2020), a new "Same case, different judge" section (Abrams et al. 2012, Cohen and Yang 2019, Arnold et al. 2018), and a new debated section on Florida's "Bias on the Bench" (2016, same scoresheet points), plus timeline, quiz and sources.
    - **"Is racism over?":** the USSC figure updated in English and Spanish.
    - **Narration:** re-narrated (en: courts and evidence; es: evidence) and synced.
    - **Fact checks:** 4 new verified items.
  - **2026-11-23, offline and PWA:**
    - `sw.js` with caches `caren-shell-v1`, `caren-runtime-v1` and `caren-saved` (the last survives version bumps).
    - Saving: `CarenLearn.offline` (`saveLesson`, `removeLesson`, `savePath`, `list` in localStorage `caren-offline`).
    - Pages: `offline.html`, `manifest.webmanifest`, icons; `site.js` registers the worker and shows the banner.
    - Audio served with Range support from blob URLs cached with CORS.
    - Tested with the server down (`.tools/offtest.js`; headless resets `navigator.onLine` on reload, so the banner was tested through events).
  - **2026-11-23, fact-check queue:**
    - `factChecks` (14 items: 6 verified, 1 corrected, 7 open) and `reviewed` per module in `learn.json`.
    - `review.html`, the lesson meta line, validation in `check_data.py`, and the quarterly `review-reminder.yml` (`scripts/ci/review_reminder.py`).
    - Sovereignty now says 575 tribes. It was re-narrated and synced, a real test of the edit, narrate and sync loop.
    - Web search hit its usage limit before the Massey sentence and the Greenwood Trust funding outcome could be checked; both are open.
  - **2026-11-23, CI checks:** `.github/workflows/checks.yml` runs `scripts/ci/check_data.py` and `scripts/ci/check_pages.js` (axe-core 4.10.2 from npm, node_modules git-ignored).
    - Verified that the data check catches a lesson edited without re-narrating.
    - All 52 page checks pass.
  - **2026-11-23, audio moved to Azure Blob Storage:**
    - Account `carenactmedia` (StorageV2, LRS, HTTPS only, TLS 1.2, centralus, RG CARENAct). Container `audio` has public blob read; CORS allows GET/HEAD from `*`.
    - 112 MP3s uploaded as `<lang>/<module>.<voice>.<sha10>.mp3` with an immutable one-year cache.
    - `scripts/sync_audio.py` uploads, writes `audio` URLs into the timing JSONs, and generates `website/audio/manifest.json` plus `docs/NARRATIONS.md`.
    - The MP3s were removed from git tracking (`.gitignore`, `.dockerignore`); the old blobs remain in git history.
    - The player uses `meta.audio`, and `podcast.py` uses `meta.audio` and `meta.bytes`.
  - **2026-11-22, accessibility pass:**
    - axe reports 0 violations on 26 page checks.
    - Skip link and `main#main` (`tabindex=-1`) added by `site.js`.
    - Reduced-motion CSS.
    - Bill panel made `inert` when closed.
    - Headings fixed on index, act and teach.
    - Contrast fixes on the deaths page (`--text-muted`) and locked badges.
    - Toolkit and press textareas given `aria-label`.
    - Map legend made focusable as a region.
    - **Map keyboard fix:** a "List places in view" panel (`#inView`) built from the active layer groups' markers and popups. Focus moves into the popup and is restored on close; popup add and remove don't trigger a rebuild. Test with `.tools/maptest.js`.
  - **2026-11-22:**
    - **Lawmaker brief** (`brief.html`): one letter-size page, verified by printing to PDF, plus a live Judiciary member table.
    - **Press kit** (`press.html`, `website/press/` logos). The media contact is a placeholder (the `PRESS` constant).
    - **Usage counts:** `stats_daily` (migration 006), `/api/hit` (text/plain beacon, bot filter, no IDs), `CarenStats.event()` in `site.js`, and `admin.html#usage`. Do Not Track and Global Privacy Control are respected.
    - **Spanish:** full translations of movements, colonizers, afro-latino, borders, enforcement and many-targets (in `.tools/es/*.py`, merged into `learn.es.json`), narrated in both Spanish voices. Podcast feeds rebuilt: es has 10 episodes.
    - **Search** (`search.html`) plus a header icon.
    - **Testing:** a sweep of 23 pages at 1280 and 390 px found no JS errors and no horizontal overflow.
  - **2026-11-11:**
    - **Lessons:** 7 more (rights, lawmaking, sovereignty, housing-today, enforcement, reparations, global-freedom), all narrated in both English voices. Spanish narration added for evidence, policing and path-forward.
    - **Learning paths:** `paths` in `learn.json`, the "all" badge rule, `?path=` navigation, and Spanish names in `learn.es.json`.
    - **Podcast:** `scripts/podcast.py` writes `website/podcast/<lang>-<voice>.xml` plus `feeds.json`, with a 3000×3000 `cover.png` and stable pubDates in lesson order.
    - **Classroom mode:** `class.html`, migration `004_classes` (classes, class_members), and the `/api/classes*` endpoints.
      - Students are identified only by nickname and Learn device ID; their progress is read from `learn_events` by `device_id`.
      - A learn.html note shows the student's class.
    - **120th Congress switch automated:**
      - `reps.js` uses NEW_CONGRESS from 2027-01-03, the newest geocoder layer, and a stale-lines note.
      - `build_zip_districts` tries CD120 first.
      - `_congress` is recorded in `zip_districts.json` and `congress` in `districts.json`.
    - **Human narrator workflow (built last, as the owner asked):**
      - `record.html` (in-browser recorder plus submission form), migration `005_narrations`, `/api/narrations` and the admin list.
      - `scripts/align_narration.py` uses faster-whisper word timestamps plus difflib alignment to the narrate.py segments.
      - Human voices go first in `audio/<lang>/index.json`.
    - **Share card:** on every lesson, in `module.html` `shareCard()`.
    - **Tooling:** the scratch folder was wiped between sessions, so the tools now live in git-ignored `.venv/` (piper-tts, lameenc, pillow), `.voices/` (Piper voice models) and `.tools/` (Node and `cdp.js` for headless checks).
  - **New modules:** afro-latino, christian-nationalism, technology, twenty-twenties, labor, culture. Spanish titles and summaries are in `learn.es.json`.
  - **Local action toolkit** (`toolkit.html`): copy-ready templates. Linked from act.html, and the council-resolution, speak-council, op-ed and coalition quests point to it.
  - **Narration pilot (2026-11-10), revised after owner feedback:**
    - **Voices:** two per lesson, female Kristin and male John (both public domain).
    - **Highlighting:** word by word (CSS Highlight API, `narration` for the word, `narration-sentence` for its sentence), driven by requestAnimationFrame.
    - **Years** are read in pairs.
    - **Sampler:** `voices.html` and `audio/samples/` hold 26 candidate voices, all public domain, CC0 or CC BY. The owner wanted "a more ethnic sounding voice"; the voice libraries don't record readers' backgrounds, so the owner picks by ear, or a volunteer narrator records the lessons.
    - **All 39 English lessons narrated (2026-11-11)** in Kristin and John at 32 kbps, 76 MB in total. Every sentence was verified to map to the page text (`data-narr`).
    - **Spanish lesson 1** (`audio/es/`): female es_MX-claude-high (Apache 2.0, about 190 Hz) and male es_MX-ald-medium (Unlicense, about 137 Hz), both Mexican Spanish. `narrate.py --lang es` overlays `learn.es.json`.
  - **Spanish (hub and spoke):**
    - **Engine:** in `site.js`. It picks the language from `?lang=`, then `localStorage` `caren-lang`, then the browser locale, and shows a selector in the header. It translates text and attributes through a MutationObserver. Writes only happen when the text changes, to avoid an observer loop.
    - **Header:** collapses to the menu when the links don't fit (`.site-header.compact`).
    - **Files:** `i18n/es.json` (about 1,100 strings plus patterns), `data/learn.es.json` (interface, quests and badges; titles and summaries for all modules; full text for before-race, evidence, policing and path-forward), and `scripts/i18n_extract.py`.
    - **Kept in English:** the bill text, letters and repeal drafts.
  - **Map:** `history` layer, and a year slider (`?year=`) that filters any layer whose markers carry a `year` option (mwt, destroyed, history).
  - **Automatic quests:** `quest:volunteer` on a successful sign-up and `quest:suggest-bill-edit` on a successful website comment (`learn.js` is loaded on `volunteer.html` and `bill.html`).
  - **New topic modules:** environment, surveillance, media, veterans, schools, health, women, lgbtq and faith, plus the reading list.
  - **How movements won** (`movements`, with the `plan` label and the `power-map` quest) and **teach-in kits** (`teach.html`).
  - **Fundraising:** discussed with the owner, not built. The recommendation is a fiscal sponsor or nonprofit structure before collecting money (see the plan).
  - **The owner's test comment:** it was never posted and lives only in their browser as Pending. Discard removes it.
