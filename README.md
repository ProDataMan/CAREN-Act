# CAREN Act Federal Advocacy

This repository supports efforts to introduce and pass a federal version of San Francisco's Caution Against Racial and Exploitative Non-Emergencies (CAREN) Act, which makes it unlawful to call the police on someone to discriminate against them.

## Live site

The site runs at **https://prodataman.github.io/CAREN-Act/website/** (GitHub Pages; https://prodataman.github.io/CAREN-Act/ redirects there). An identical copy with a private database runs on Azure (see [Two copies of the site](#two-copies-of-the-site-one-database)).

**Take action**
- **Take action hub:** call and write your members of Congress, state lawmakers and city council, register to vote, know your rights: https://prodataman.github.io/CAREN-Act/website/act.html
- **Your county's numbers and story** (lynchings by name, destroyed communities, redlining, covenants, old laws, boarding schools and camps, and 911 call outcomes nearby), with a share image and "Use my location": https://prodataman.github.io/CAREN-Act/website/county.html (e.g. [Hinds County, MS](https://prodataman.github.io/CAREN-Act/website/county.html?f=28049))
- **Draft federal bill (click a paragraph to comment or suggest an edit):** https://prodataman.github.io/CAREN-Act/website/bill.html
- **Volunteer as a state ally:** https://prodataman.github.io/CAREN-Act/website/volunteer.html
- **Embeddable lawmaker lookup for partner sites:** https://prodataman.github.io/CAREN-Act/website/embed.html (embed code on the Take action page)

**Learn**
- **How we got here, and the way out:** sourced history lessons with evidence labels, quizzes, quests, XP and badges: https://prodataman.github.io/CAREN-Act/website/learn.html
- **New (Nov 10): Columbus, the colonizers, and systemic racism:** [Columbus: what his own records say](https://prodataman.github.io/CAREN-Act/website/module.html?m=columbus), [The colonizers](https://prodataman.github.io/CAREN-Act/website/module.html?m=colonizers), [Systemic racism](https://prodataman.github.io/CAREN-Act/website/module.html?m=systemic), [Is racism over? The evidence today](https://prodataman.github.io/CAREN-Act/website/module.html?m=evidence), [Banking, insurance and taxes](https://prodataman.github.io/CAREN-Act/website/module.html?m=banking), [Courts](https://prodataman.github.io/CAREN-Act/website/module.html?m=courts)
- **New (Nov 11):** [Your rights with police](https://prodataman.github.io/CAREN-Act/website/module.html?m=rights), [How a bill becomes law](https://prodataman.github.io/CAREN-Act/website/module.html?m=lawmaking), [Native nations today](https://prodataman.github.io/CAREN-Act/website/module.html?m=sovereignty), [Housing today](https://prodataman.github.io/CAREN-Act/website/module.html?m=housing-today), [Immigration enforcement now](https://prodataman.github.io/CAREN-Act/website/module.html?m=enforcement), [Repair and reparations](https://prodataman.github.io/CAREN-Act/website/module.html?m=reparations), [The global Black freedom struggle](https://prodataman.github.io/CAREN-Act/website/module.html?m=global-freedom)
- **Brief for lawmakers:** https://prodataman.github.io/CAREN-Act/website/brief.html
  - A one-page, letter-size policy brief (print or save as PDF). The SF 911 and BJS figures fill in from the site's data.
  - Below it, a live table of House and Senate Judiciary Committee members with phone and contact links. Rep. Janelle Bynum is flagged as the natural sponsor, because she wrote Oregon's 2019 law.
- **Press kit:** https://prodataman.github.io/CAREN-Act/website/press.html. It has a boilerplate paragraph, a sourced fact sheet, a press release template, story ideas, and logos (`website/press/`).
  - **⚠️ Owner:** fill in `PRESS = { name, email, phone }` in `press.html` to publish a media contact. Until then reporters are pointed to GitHub.
- **Search:** https://prodataman.github.io/CAREN-Act/website/search.html, plus a magnifier icon in the header of every page.
  - **Coverage:** every lesson section, learning paths, quests, books, destroyed communities, boarding schools and camps, old laws, contested deaths, all 3,222 counties, and the site's pages.
  - **How it works:** entirely in the browser, accent-insensitive, and in Spanish too.
- **Usage counts (privacy-respecting):** each page view and milestone sends only a page or event name, the language, and the referring site's name.
  - **Milestones:** lesson read, quiz passed, quest done, narration started or finished, share, class join, story sent.
  - **Storage:** daily totals in `stats_daily` (migration `006_stats`). No cookies, IP addresses, device or user IDs.
  - **Opt-out:** nothing is sent when the browser has Do Not Track or Global Privacy Control on.
  - **Where to see it:** `admin.html#usage` shows totals, a per-lesson funnel (views, listens, heard, read, quiz, shares), top pages, quests, referring sites and daily views.
  - **API:** `POST /api/hit` and `GET /api/admin/stats?days=`.
- **Accessibility (reviewed 2026-11-22):** axe-core 4.10 (WCAG 2.0, 2.1 and 2.2 A/AA, plus best practices) reports **0 violations** on all 24 pages, the Spanish Learn page and a phone-width lesson.
  - **Fixed:** missing main landmarks (map, bill title, embed), heading order (map layer groups, Take action steps, teach-in kits), low-contrast text (locked badges, chart footnotes), unlabeled template text areas, small tap targets in link lists, a scrollable legend that couldn't be reached by keyboard, and the closed comment panel (now `inert`).
  - **Added:** a "Skip to main content" link on every page and respect for reduced-motion settings (animations off, narration scrolls without animation). Keyboard navigation was tested with real Tab and Enter key presses.
  - **Map keyboard access (fixed 2026-11-22):** markers are drawn on a canvas, so they can't take focus. The **List places in view** button in the layers panel opens a list of every point in the active layers within the current view (up to 150, nearest the center first).
    - Each entry is a button that opens that place's pop-up and moves focus into it. Escape returns to the same entry.
    - The list follows panning and zooming.
    - The map container has an accessible description of its keyboard controls (arrows pan, plus and minus zoom).
    - Tested with real Tab, Enter and Escape key presses.
  - **Known limits:** audio is computer-narrated, and the full text is always on the page.
  - **Re-test:** `.tools/axe.js URL WIDTH` (headless Chrome plus axe-core).
- **Opportunity Atlas (2026-12-06):** map layer **Where Black children get ahead** and a county page card: for children who grew up in each county in low-income families, the average adult income rank (out of 100) of Black and white children, from the Opportunity Atlas (Chetty et al., 2018). Built by `python3 scripts/build_data.py opportunity` into `data/opportunity.json` (also part of the weekly refresh); Black and white figures shown only where at least 100 children. Listed on the Data page.
- **Spoken introductions (2026-12-06):** every lesson, learning path and main page has a one-minute narrated introduction (both voices): a **Listen to an introduction** button with a transcript under each page title, a **Path intro** button on each learning path, and a **Start here** podcast feed (`podcast/en-intros-female.xml`, `en-intros-male.xml`) listed on the Learn page. Made by `scripts/intros.py` (Piper, offline; audio in Azure Blob Storage, transcripts in `website/audio/en/intros.json`). Lesson and path scripts are written from `learn.json`; page scripts are in `data/intros_pages.json`. Re-run `scripts/intros.py` after editing either; it records only what changed, and CI fails if an intro is stale. English only for now.
- **Flash cards (2026-12-06):** [flashcards.html](https://prodataman.github.io/CAREN-Act/website/flashcards.html) (in the menu) has 700+ cards: 58 hand-written featured cards (inventions and science, people, history, myth or fact, research) plus every lesson's timeline dates and quiz questions. Filter by deck or lesson, flip, mark “I knew it” (saved on the device), shuffle, share. Each card links to its lesson section and the lesson's intro podcast. On the first page of each visit a **Did you know?** card appears bottom right (off with “Don't show these”; English only for now). Cards are built by `scripts/build_flashcards.py` from `learn.json` and `data/cards_featured.json`; CI fails if the built files are stale.
- **Feedback and suggestions (2026-11-29):** a **Feedback** button on every page (bottom left, and in the footer) opens one short form with no account needed: corrections, new topics, lesson updates, map data, site problems, press and privacy requests. On lessons it records the lesson and section, and every section has **Suggest an edit to this section**. The Learn page has **Suggest a topic**. Submissions are saved in the database and reviewed at `admin.html#feedback`. If the server is down, the form offers to post on GitHub instead. Spanish included. (`CarenFeedback.open({kind, module, section})` in `assets/site.js`; `?feedback&kind=topic` opens it from a link.)
- **Review and fact-check queue:** https://prodataman.github.io/CAREN-Act/website/review.html
  - **Lessons:** each has a `reviewed` field (`{"date", "by"}`, null until a historian reviews it). Lesson pages show the review status and a "Fact-checked <date>" link.
  - **`factChecks` in `learn.json`:** time-sensitive claims with a status (open, verified or corrected), date checked, note, sources and recheck date.
  - **CI** requires checked items to have a date and a source.
  - **2026-12-28:** a **Canada and the border** learning path with two new lessons: [Canada: the North Star and its own color line](https://prodataman.github.io/CAREN-Act/website/module.html?m=canada) (slavery in Canada, the Underground Railroad, Africville, Viola Desmond, the head tax, residential schools and the Kamloops findings, policing, Bill 21) and [Immigration and the economy](https://prodataman.github.io/CAREN-Act/website/module.html?m=immigration-economy) (gas prices, jobs, housing, taxes and crime in the U.S. and Canada, and how to talk about it in a family). 9 featured flash cards, 7 fact checks (2 open).
  - **2026-12-28:** **visitors in Canada** (guessed in the browser from the device's time zone or a `-CA` browser language; nothing is sent) see a 🍁 banner pointing to the Canada path (French text for French browsers), Canada flash cards first in the welcome card, and the Canada path first on Learn. "Not in Canada?" on the banner, or `?region=us` / `?region=ca` on any page, overrides the guess on that device. Code: the region block in `website/assets/site.js`.
  - **2026-12-06 (later):** a **Government** learning path with five new lessons: [Redistricting](https://prodataman.github.io/CAREN-Act/website/module.html?m=redistricting) (through Louisiana v. Callais and the 2025–2026 map war), [Taxes and race](https://prodataman.github.io/CAREN-Act/website/module.html?m=taxes), [White flight and the return to the city](https://prodataman.github.io/CAREN-Act/website/module.html?m=white-flight), and [Presidents and race, part 1](https://prodataman.github.io/CAREN-Act/website/module.html?m=presidents-early) and [part 2](https://prodataman.github.io/CAREN-Act/website/module.html?m=presidents-modern), every president's record, with Donald Trump's sorted into documented, reported-and-denied, and debated. 7 new fact checks; 2 earlier ones verified.
  - **2026-12-06:** a new lesson, [Black inventors and scientists](https://prodataman.github.io/CAREN-Act/website/module.html?m=inventors): what they made (from Thomas Jennings and Norbert Rillieux to Katherine Johnson, Mark Dean and Kizzmekia Corbett), the patent law and violence that held them back, and popular claims that go too far (Morgan and the traffic light, Carver and peanut butter, Drew's death). 6 new fact checks.
  - **2026-11-29 (later):** a new lesson on prison labor and private prisons, the Lloyd/Legleitner case (26 years versus about 2) in the Courts lesson, and a correction of the claim that Georgia made homelessness a felony. 7 new fact checks.
  - **2026-11-29:** the Courts lesson was expanded with the sentencing-disparity research (equal criminal history comparisons, judge-level studies, Florida's "Bias on the Bench"), and 4 claims were verified.
  - **First pass (2026-11-23):** verified the Massey verdict, the Greenwood Trust, the Los Angeles stops ruling (Noem v. Vasquez Perdomo), the revocation of EO 14074 and the ProPublica citizen detentions. Corrected the tribe count to 575 (Lumbee, December 2025). 7 items are open.
- **Offline lessons (installable app):**
  - **Saving:** "⬇ Save for offline" on any lesson, and "Save this path for offline" on each learning path card. Each saves the lesson page, data and narration in the visitor's chosen voice.
  - **The saved list** is at learn.html#offline, with sizes and remove buttons.
  - **How it works:** `website/sw.js` (service worker) serves pages, scripts and data network-first with a cache fallback, and saved audio cache-first with byte-range support so seeking works offline. Unsaved pages fall back to `offline.html`, which lists what's saved.
  - **App:** `manifest.webmanifest` and `website/icons/` make the site installable. A banner shows when the connection drops, and progress syncs when it returns.
  - **Tested end to end** with the server stopped: lesson, quiz and narration with seeking all worked, and an unsaved page fell back to the offline page.
  - **Updating it:** change `VERSION` in `sw.js` when the core file list changes.
- **Volunteer narrators:** https://prodataman.github.io/CAREN-Act/website/record.html (linked from every lesson's Listen bar, and the "Lend your voice" quest is worth 150 XP).
  - **The volunteer** picks a lesson, reads the script while the page records it in the browser, downloads the file, shares it by link (Drive, Dropbox or iCloud), and submits the link with a credit name and a license (CC BY 4.0 or CC0).
  - **Submissions** appear in `admin.html#narrations`.
  - **To publish one:** download it, listen, then run `.venv/bin/python scripts/align_narration.py <lesson> <file> --name <key> --label "Narrated by <Name>" [--lang es]`. That needs `.venv/bin/pip install faster-whisper`; the Whisper model downloads once.
  - **What the script does:** transcribes the recording offline, lines up its words with the lesson text, fills in missing words, writes `audio/<lang>/<lesson>.<key>.mp3` and `.json`, and puts the human voice first in that lesson's voice menu.
  - **Match percentage:** it prints how much of the text matched. Below 85% means the reader skipped or added text. Tested on a known recording: 94% matched, with sentence starts within 0.24 s on average.
  - **Afterward:** commit, mark the submission published, and re-run `scripts/podcast.py` if you want it in the feed.
- **Podcast:** every narrated lesson as a podcast. Feeds: [English, female voice](https://prodataman.github.io/CAREN-Act/website/podcast/en-female.xml), [English, male voice](https://prodataman.github.io/CAREN-Act/website/podcast/en-male.xml), [Spanish, female voice](https://prodataman.github.io/CAREN-Act/website/podcast/es-female.xml), [Spanish, male voice](https://prodataman.github.io/CAREN-Act/website/podcast/es-male.xml). Links and app instructions are at learn.html#podcast. Run `.venv/bin/python scripts/podcast.py` after any narration run.
- **Classroom mode:** https://prodataman.github.io/CAREN-Act/website/class.html
  - **Teachers** sign in with Google and create a class with a 6-character code, optionally assigning a learning path.
  - **Students** join with the code and a nickname only: no account, email or real name.
  - **The dashboard** shows each student's lessons read (✓), quizzes passed (★) and XP, with CSV export, removing a student and archiving.
  - **Database and API:** migration `004_classes`; `/api/classes`, `/api/classes/:code/progress`, `/api/classes/join`, `/api/classes/:code/public`.
- **Share card on every lesson:** a 1080×1080 image with the lesson title and summary (Web Share, or download), plus Facebook, X and copy-link buttons.
- **Learning paths:** https://prodataman.github.io/CAREN-Act/website/learn.html#paths. The 8 guided sequences are Start here, For skeptics, Black history, For teachers, For lawmakers and staff, For organizers, Latino and immigrant history, and Native nations. Each has a badge (rule `{"all": [...]}`), and lessons opened from a path (`?path=`) navigate within it.
- **New (Nov 10, later):** [The African diaspora in Latin America and the Caribbean](https://prodataman.github.io/CAREN-Act/website/module.html?m=afro-latino), [Christian nationalism and race](https://prodataman.github.io/CAREN-Act/website/module.html?m=christian-nationalism), [Technology and AI](https://prodataman.github.io/CAREN-Act/website/module.html?m=technology), [The 2020s](https://prodataman.github.io/CAREN-Act/website/module.html?m=twenty-twenties), [Labor](https://prodataman.github.io/CAREN-Act/website/module.html?m=labor), [Sports, music and culture](https://prodataman.github.io/CAREN-Act/website/module.html?m=culture)
- **Teach-in kits (slides, printable handout, facilitator guide for every written module):** https://prodataman.github.io/CAREN-Act/website/teach.html
- **How movements won, and the playbook for this one:** https://prodataman.github.io/CAREN-Act/website/module.html?m=movements
- **Start here, three things everyone should know:** https://prodataman.github.io/CAREN-Act/website/learn.html#three
- **New modules (Nov 10):** [What we built: Black towns](https://prodataman.github.io/CAREN-Act/website/module.html?m=black-towns), [Wealth: built, blocked and taken](https://prodataman.github.io/CAREN-Act/website/module.html?m=wealth), [The fight for the vote](https://prodataman.github.io/CAREN-Act/website/module.html?m=voting), [Mass incarceration](https://prodataman.github.io/CAREN-Act/website/module.html?m=incarceration), [Many targets: Latino, Asian, Native](https://prodataman.github.io/CAREN-Act/website/module.html?m=many-targets), [Equal or better: what the evidence shows](https://prodataman.github.io/CAREN-Act/website/module.html?m=performance)
- **Earlier modules:** [Before race: where the fear came from](https://prodataman.github.io/CAREN-Act/website/module.html?m=before-race), [Science as a weapon](https://prodataman.github.io/CAREN-Act/website/module.html?m=science), [Burned, flooded and taken (Black Wall Street and more)](https://prodataman.github.io/CAREN-Act/website/module.html?m=destroyed), [Policing and the 911 call](https://prodataman.github.io/CAREN-Act/website/module.html?m=policing), [The path forward](https://prodataman.github.io/CAREN-Act/website/module.html?m=path-forward)
- **Map through time:** the **Time** slider in the layers panel filters lynchings, destroyed communities, boarding schools and camps by year. For example, [America in 1921](https://prodataman.github.io/CAREN-Act/website/?layers=mwt,destroyed,history&year=1921) (`?year=` sets it).
- **Map of prison labor, private prisons and sentencing gaps:** https://prodataman.github.io/CAREN-Act/website/?layers=justice&at=32.5,-89.5,5 (prison farms and convict-leasing sites, states that pay nothing for prison work, private prison bed guarantees, and courts where studies or investigations found racial sentencing gaps; judges are named only where a published source named them, with their response).
- **Map of communities burned, flooded or taken:** https://prodataman.github.io/CAREN-Act/website/?layers=destroyed (Greenwood, Tulsa: [?layers=destroyed,redlining&at=36.16,-95.99,13](https://prodataman.github.io/CAREN-Act/website/?layers=destroyed,redlining&at=36.16,-95.99,13))

**Organize locally**
- **Local action toolkit:** the plan, a city council resolution, a model ordinance, public comment testimony, a public records request for 911 data, a meeting checklist, a coalition letter and a letter to the editor: https://prodataman.github.io/CAREN-Act/website/toolkit.html

**Stories**
- **In our own words:** first-person stories and recorded elders' stories, reviewed by an editor before publishing, plus a guide to recording an elder and links to oral-history archives: https://prodataman.github.io/CAREN-Act/website/stories.html

**Map and data**
- **Priority heat map:** https://prodataman.github.io/CAREN-Act/website/
- **How to read the map, with one-click example views:** https://prodataman.github.io/CAREN-Act/website/#how-to-read
- **Data sources, methodology and worked score examples:** https://prodataman.github.io/CAREN-Act/website/data.html (scores: [#score](https://prodataman.github.io/CAREN-Act/website/data.html#score); what "suspicious person" 911 calls lead to: [#calls](https://prodataman.github.io/CAREN-Act/website/data.html#calls))
- **Contested hanging deaths and CDC deaths by race:** https://prodataman.github.io/CAREN-Act/website/deaths.html (CDC WONDER export guide for volunteers: [#export](https://prodataman.github.io/CAREN-Act/website/deaths.html#export))
- **Old laws tracker (getting Jim Crow and sundown laws off the books):** https://prodataman.github.io/CAREN-Act/website/laws.html
- **How the SF CAREN Act came about:** https://prodataman.github.io/CAREN-Act/website/history.html
- **Original SF ordinance (PDF):** https://prodataman.github.io/CAREN-Act/docs/SF-CAREN-Act.pdf

**Report something**
- **An old law still on the books:** https://github.com/ProDataMan/CAREN-Act/issues/new?template=residual-law.yml
- **A contested death:** https://github.com/ProDataMan/CAREN-Act/issues/new?template=contested-death.yml

Map links can preselect layers and a location, for example `?layers=redlining,covenants&at=44.96,-93.27,12` (latitude, longitude, zoom). A `?layers=` link shows exactly the layers listed.

---

## Languages (English and Spanish)

The site uses a **hub and spoke** model: English is the hub, and each other language is a spoke.
- **Choosing the language:** a selector in the header of every page. The site also switches automatically: `?lang=es`, then the visitor's saved choice, then the browser's language (any `es-*` locale gets Spanish).
- **Page text:** `website/i18n/es.json`. The engine at the bottom of `assets/site.js` swaps English text for Spanish as pages render. It maps exact English strings in `strings`, uses regex `patterns` for text that contains numbers, and leaves missing strings in English.
- **Lesson content:** `website/data/learn.es.json`, which overlays `learn.json` by module ID and position. Modules without a translation show a notice and stay in English.
- **To find untranslated text:** run `python3 scripts/i18n_extract.py`, or `python3 scripts/i18n_extract.py es --missing`. It extracts every English string from the pages and scripts and reports which ones a spoke lacks.
- **To add a language:** add it to `LANGS` in `site.js`, then create `i18n/<lang>.json` and `data/learn.<lang>.json`.
- **Status (Nov 10):**
  - all page text is translated except proper names;
  - all Learn interface text, quests, badges and the three things are translated, and every module's title and summary;
  - ten full modules are translated (before race, evidence, policing, path forward, movements, colonizers, afro-latino, borders, enforcement, many-targets), which completes the "Start here" and "Latino and immigrant history" paths in Spanish;
  - the other modules still need their full text translated.
- **Kept in English on purpose:** the bill text, letters to lawmakers and repeal drafts, because officials receive them in English.
- Translations are drafts and need review by a fluent volunteer.

## Status at a glance (November 9, 2026)

| Area | Status |
|---|---|
| GitHub Pages site | ✅ Live, redeploys on every push to `main` |
| Azure server + database | ✅ Live. Deploys on every push. `/api/health` reports `"db":"ok"` |
| Volunteer sign-up (private, Azure SQL) | ✅ Works on both copies of the site. No sign-ups yet |
| Bill comments | ✅ Saved in the database first (since 2026-11-29); an editor publishes each one to GitHub from `admin.html#billComments` |
| Feedback | ✅ A Feedback button on every page (bottom left and in the footer), plus “Suggest an edit” on every lesson section and “Suggest a topic” on Learn. Saved in the database, reviewed at `admin.html#feedback` |
| Google sign-in | ✅ Switched on (Nov 9). Test it on the admin page and the Learn page |
| Facebook sign-in | ⬜ Not started (see [Step C](#c-facebook-sign-in-optional)) |
| Weekly data refresh | ✅ Runs Mondays 09:17 UTC. Tested by hand on Nov 9. It now also redeploys the Azure copy |
| Learn section | ✅ Live: 55 modules, all written and narrated (English, two voices), each with a teach-in kit. 10 learning paths. 50 quests in 6 categories, plus a reading list of 18 books. ⚠️ Not yet reviewed by a historian | Progress saves by device ID; sign-in adds a profile and badge card. ⚠️ No historian has reviewed the modules yet |
| GitHub issues | None yet: no comments, old-law reports, volunteers or cases filed |
| Outreach to JULIAN and LDF | ⬜ Letters drafted, not yet sent |

Check the server at any time:

```bash
curl https://caren-act-server.calmpebble-c668572f.centralus.azurecontainerapps.io/api/health
```

`"db":"ok"`, `"comments":true` and `"google":true` mean everything is switched on. `"db":"waking"` is normal for up to a minute after the database has been idle.

---

## Owner's to-do list

### A. Switch on website comments (1 minute)

The `github-token` secret is already stored on the app, but the app isn't told to use it. Run this together with Step B:

```bash
az containerapp update -n caren-act-server -g CARENAct --set-env-vars \
  GITHUB_TOKEN=secretref:github-token \
  GOOGLE_OAUTH_CLIENT_SECRET=secretref:google-client-secret
```

Then `/api/health` should show `"publish":true`. Website comments are saved in the database (`"comments":true` once the database is connected) and the bill page shows **Post comment**. When an editor clicks **Publish** on `admin.html#billComments`, the comment is posted as a GitHub issue labeled `bill-comment`, with "Posted from the website by: <name>" (or *Anonymous*). Each IP address can post 10 an hour, and @mentions are disabled so a comment can't notify GitHub users.

The token should be a fine-grained token limited to this repository with only **Issues: Read and write**, and it expires after the period you chose. To replace it, create a new one at https://github.com/settings/personal-access-tokens/new and run `az containerapp secret set -n caren-act-server -g CARENAct --secrets github-token=NEW_TOKEN`, then restart the app (`az containerapp revision restart`, or push any change).

### B. Finish Google sign-in (1 minute)

`GOOGLE_OAUTH_CLIENT_ID` and the `google-client-secret` secret are set. The command in Step A also connects the secret. Afterward:

1. Check that the Google OAuth client's **Authorized redirect URI** is exactly `https://caren-act-server.calmpebble-c668572f.centralus.azurecontainerapps.io/auth/google/callback`.
2. Check that the OAuth consent screen is **published** (not "Testing"), with the privacy policy URL `https://prodataman.github.io/CAREN-Act/website/privacy.html`.
3. `/api/health` should show `"google":true`. Open https://prodataman.github.io/CAREN-Act/website/admin.html, sign in with your Google account (it's in `ADMIN_EMAILS`), and you'll see the volunteer list.

To add admins: `az containerapp update -n caren-act-server -g CARENAct --set-env-vars ADMIN_EMAILS=you@example.com,other@example.com`. This replaces the list, so include yourself.

### C. Facebook sign-in (optional)

1. Go to https://developers.facebook.com/apps → **Create App**, and choose **Authenticate and request data from users with Facebook Login**.
2. **Use cases → Facebook Login → Settings**: add the Valid OAuth Redirect URI `https://caren-act-server.calmpebble-c668572f.centralus.azurecontainerapps.io/auth/facebook/callback`.
3. **App settings → Basic**: set the Privacy Policy URL and the *Data deletion instructions URL* to `https://prodataman.github.io/CAREN-Act/website/privacy.html`. Copy the **App ID** and **App Secret**.
4. Make sure the `email` permission is added, then switch the app to **Live**.
5. Store the credentials:
   ```bash
   az containerapp secret set -n caren-act-server -g CARENAct --secrets facebook-app-secret=PASTE_SECRET
   az containerapp update -n caren-act-server -g CARENAct --set-env-vars \
     FACEBOOK_OAUTH_APP_ID=PASTE_APP_ID FACEBOOK_OAUTH_APP_SECRET=secretref:facebook-app-secret
   ```

### D. Outreach

Send the letters to JULIAN (Jill Collen Jefferson) and the NAACP Legal Defense Fund through their website contact forms. They were shared with you privately and aren't stored in this public repo. Point new volunteers to the volunteer page.

### E. January 3, 2027: switch to the 120th Congress (mostly automatic)

The 120th Congress takes office January 3, 2027, and several states redrew their districts. The site switches over by itself:
- **Members:** names, photos and contact details load live from `@unitedstates/congress-legislators`, which is updated on January 3.
- **Address lookup** (`reps.js`): from January 3 at noon Eastern, it uses the Census geocoder's `Current_Current` vintage and the newest "Congressional Districts" layer. If the Census Bureau hasn't published the 120th lines yet, it falls back to the 119th lines and tells the visitor to double-check at house.gov.
- **ZIP lookup:** the weekly refresh tries the Census 120th-Congress ZCTA file (`tab20_cd12020_zcta520_natl.txt`) first and uses it as soon as it exists. `zip_districts.json` records the Congress in `_congress`.
- **District demographics:** labeled "(2023–2026 district lines)" until the Census publishes ACS data for the new districts. Then change `"congress": 119` in `build_acs` (`scripts/build_data.py`).

**Owner checklist for the first week of January 2027:**
1. Try the lookup with an address in Texas, California and North Carolina, three states that redrew.
2. Check the Actions log for the "ZCTA -> CD120" line.
3. Update the bill page and letters if a sponsor emerges.

### F. Later, when you have the keys (optional)

- **AI letter helper:** turns a visitor's few sentences into a polished personal letter that they review and send. It needs an Anthropic API key from https://console.anthropic.com, billed separately from a Claude Pro subscription. With Claude Haiku 5.5, a letter costs about $0.001, so 1,000 letters is roughly $1. Set a monthly spend limit (for example $10) under Billing → Limits.
- **State legislator names and a weekly state bill watcher:** these need a free Open States key from https://open.pluralpolicy.com/accounts/profile/. Until then, the lookup shows each visitor's exact state districts and links to Open States.
- **Federal bill tracking:** this needs a free Congress.gov (api.data.gov) key.
- **Police Scorecard data:** request a key at policescorecard.org.

---

## Ongoing editor work

| Task | Where | How |
|---|---|---|
| Read feedback and topic suggestions | `/website/admin.html#feedback` | Set each to reviewing, done or declined, and add a note. Reply from your own email. Put accepted corrections in the fact-check queue. |
| Publish or decline a bill comment | `/website/admin.html#billComments` | **Publish** makes it a public GitHub issue; **Decline** keeps it private. |
| Approve a bill comment's edit | [Issues labeled `bill-comment`](https://github.com/ProDataMan/CAREN-Act/issues?q=label%3Abill-comment) | Add the `accepted` label. The edit is merged into the bill on both copies of the site and the commenter gets a ⭐. Add `hidden` for spam. |
| Verify an old-law report | [Issues labeled `residual-law`](https://github.com/ProDataMan/CAREN-Act/issues?q=label%3Aresidual-law) | Confirm the citation in the current official code, then swap `needs-verification` for `verified`. Move it along `repeal-requested` → `repeal-introduced` → `repealed`, or label it `not-residual`. |
| Review stories | `/website/admin.html#stories` | Approve first-person accounts that don't name private people or make unverifiable accusations. Contact emails are never shown publicly. |
| Welcome a volunteer | `/website/admin.html` (private sign-ups) or [issues labeled `volunteer`](https://github.com/ProDataMan/CAREN-Act/issues?q=label%3Avolunteer) | Set status **active** on the admin page, or add `volunteer-active`, then assign them to reports in their state. |
| Add a destroyed community | [Issues labeled `local-history`](https://github.com/ProDataMan/CAREN-Act/issues?q=label%3Alocal-history) (from the "Uncover local history" quest) | Check the source, then add an entry to `website/data/destroyed_communities.json` and mention it in the "Burned, flooded and taken" module in `learn.json`. |
| Add a contested-death case | [Issues labeled `contested-death`](https://github.com/ProDataMan/CAREN-Act/issues?q=label%3Acontested-death) | Verify the sources, then add an entry to `website/data/contested_deaths.json` and push. |
| Add CDC WONDER exports | [Issues labeled `cdc-wonder`](https://github.com/ProDataMan/CAREN-Act/issues?q=label%3Acdc-wonder) | Save the `.txt` files to `website/data/cdc_wonder/`, run `python3 scripts/build_data.py wonder`, and push. |
| **New law or history source found** | `website/data/learn.json`, then README and `context.md` | **Standing rule:** add it to the right module's section, timeline and `sourcesList`, with an evidence label (`documented`, `debated` or `belief`). Then update this README and `context.md`. |
| Review a Learn module | `website/data/learn.json` | Once a historian has reviewed a module, change its `status` from `draft` to `reviewed` and update the `review` note at the top. |
| Refresh map data now | Actions → **Refresh map data** → **Run workflow** | Runs automatically every Monday. |
| Change the priority-score weights | `PRIORITY_WEIGHTS` in `scripts/build_data.py` | Keep them adding up to 1, run `python3 scripts/build_data.py`, and push. Examples are on [data.html#score](https://prodataman.github.io/CAREN-Act/website/data.html#score). |
| Watch the server | `az containerapp logs show -n caren-act-server -g CARENAct --tail 100` | Also see https://github.com/ProDataMan/CAREN-Act/actions for deploys. |

---

## Two copies of the site, one database

| | GitHub Pages | Azure |
|---|---|---|
| URL | https://prodataman.github.io/CAREN-Act/website/ | https://caren-act-server.calmpebble-c668572f.centralus.azurecontainerapps.io/website/ |
| Hosting | Free static hosting, deployed on every push to `main` (branch `main`, repo root) | Container App `caren-act-server`, deployed by `deploy-server.yml` |
| Volunteer sign-up, coverage counts | Calls the Azure API (CORS) | Same origin |
| Sign-in and admin page | Signs in on Azure, then returns with a session token kept in the browser and sent as `Authorization: Bearer` | Regular sign-in cookie |
| Bill comments | Published comments read from GitHub issues; new ones saved through the Azure API for review (GitHub fallback if it's down) | Same |
| Feedback form | Saved through the Azure API (GitHub fallback if it's down) | Same |
| Map, data, trackers, lookup | Static | Static |

Browsers never connect to the database directly. Every read and write goes through the API on Azure. If the API is down, GitHub Pages keeps working and falls back to GitHub-based sign-up and commenting.

## Azure resources

| Resource | Details |
|---|---|
| Container App | `caren-act-server`, resource group `CARENAct` (Central US), environment `caren-act-env`, 0–2 replicas (scales to zero), port 8080, system-assigned managed identity |
| Image | `ghcr.io/prodataman/caren-act-server:<commit sha>` (public package) |
| Database | `CAREN_Act` on Azure SQL server `postgresdata.database.windows.net` (resource group `Ohana`; SQL Server despite the name). Serverless GP_S_Gen5 on the free offer, auto-pauses after 60 minutes, and pauses rather than bills if the free monthly limit is used up. The app signs in with its managed identity, so there's no password |
| Deploy identity | App registration `ohana-belltown-github-deploy` (shared with Ohana_Belltown and No_Limit_Auto_Salon). Federated credentials `caren-act-main` and `caren-act-main-withid` (GitHub's ID-based subject `repo:ProDataMan@9538094/CAREN-Act@1450580633:ref:refs/heads/main`), with Contributor on `CARENAct` only |
| Repo secrets | `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` |
| App settings | `DB_SERVER`, `DB_NAME`, `PUBLIC_BASE_URL`, `CORS_ORIGINS` (https://prodataman.github.io), `NODE_ENV`, `PORT`, `ADMIN_EMAILS`, `GOOGLE_OAUTH_CLIENT_ID`. To be connected: `GITHUB_TOKEN`, `GOOGLE_OAUTH_CLIENT_SECRET`. Optional: `FACEBOOK_OAUTH_APP_ID`/`FACEBOOK_OAUTH_APP_SECRET`, `GITHUB_REPO` |
| App secrets | `github-token`, `google-client-secret` (add `facebook-app-secret` for Step C) |

**Rebuilding from scratch:** `scripts/azure-setup.sh` creates both federated credentials, the role assignment and the repo secrets. `server/sql/grant-app-identity.sql` (run in the Portal query editor for `CAREN_Act` while signed in with Microsoft Entra) creates the database user for the app's identity. The GHCR package must be public. Your GitHub CLI needs the `workflow` and `write:packages` scopes to push workflow files.

### Costs

- **Container App:** scales to zero when idle and should stay within Azure's monthly free grant at campaign traffic, plus a small Log Analytics workspace for logs.
- **Database:** on Azure SQL's free offer (100,000 vCore-seconds and 32 GB a month). It pauses if that runs out, so there are no overage charges.
- **GitHub Pages, Actions and public container images:** free.

## Server API (`server/`)

Node.js 22 + Express + `mssql`. It serves `website/` and `docs/`, and creates its tables from `server/src/migrations/*.sql` on first start.

| Endpoint | Purpose |
|---|---|
| `GET /api/health` | Database, comments and sign-in status |
| `POST /api/volunteers` | Private volunteer sign-up (rate-limited, honeypot) |
| `GET /api/volunteers/coverage` | Public counts by state only |
| `POST /api/comments` | Saves a bill comment for review (table `bill_comments`). Validates the comment format, allows 10 per hour per IP, and disables @mentions |
| `GET /api/admin/bill-comments`, `PATCH /api/admin/bill-comments/:id` | Admin review; status `published` creates the labeled GitHub issue (needs `GITHUB_TOKEN`), `declined` keeps it private |
| `POST /api/feedback` | Feedback from any page (table `feedback`): kind, page, lesson and section, message, optional source, name and email. 10 per hour per IP, honeypot |
| `GET /api/admin/feedback`, `PATCH /api/admin/feedback/:id` | Admin review: new, reviewing, done or declined, with a note |
| `GET /api/me` | Current sign-in |
| `POST /api/learn/sync` | Learn progress. Takes the browser's random device ID and its event keys (`read:<module>`, `quiz:<module>`, `quest:<id>`). Returns the saved events. XP comes from `learn.json` on the server, never from the browser. When signed in, it moves the device's progress onto the profile. 120 calls per hour per IP |
| `POST /api/stories`, `GET /api/stories` | Story submission (rate-limited, honeypot, consent required) and the public list of approved stories |
| `GET /api/admin/stories`, `PATCH /api/admin/stories/:id` | Admin review: new, approved or rejected (on `admin.html`) |
| `GET /api/learn/teams` | XP and learner counts by state (public totals only) |
| `GET /api/admin/volunteers`, `PATCH /api/admin/volunteers/:id` | Admin only |
| `/auth/google`, `/auth/facebook`, `/auth/logout` | Sign-in. After sign-in, GitHub Pages gets its session token in the URL fragment, and only origins in `CORS_ORIGINS` can receive it |

To run it locally: `cd server && npm install && DB_SERVER=postgresdata.database.windows.net DB_NAME=CAREN_Act npm start`. Your `az login` must be allowed through the SQL firewall.

## GitHub Actions

| Workflow | Trigger | What it does |
|---|---|---|
| `checks.yml` | Every push to `main` that touches `website/`, `scripts/` or `server/`, every pull request, or a manual run | **Data check** (`scripts/ci/check_data.py`): every JSON parses; module, quest, badge and path references are valid; Spanish translations match the English structure; every narration matches the current lesson text and has a stored audio URL in the manifest. **Page check** (`scripts/ci/check_pages.js`): 26 pages in headless Chrome at 1280 and 390 px, failing on JavaScript errors, horizontal overflow or any axe-core accessibility violation |
| `review-reminder.yml` | The 1st of January, April, July and October, or a manual run | Opens a `fact-check` issue listing open fact checks, rechecks due within 30 days, and lessons not yet reviewed by an expert (`scripts/ci/review_reminder.py`) |
| `deploy-server.yml` | Every push to `main` that touches `server/`, `website/` or `docs/`, or a manual run | Builds the image, pushes it to GHCR, and updates the Container App through OIDC |
| `refresh-data.yml` | Mondays 09:17 UTC, or a manual run | Rebuilds `website/data/` from the publishers, commits any changes, rebuilds GitHub Pages and starts the Azure deploy |
| `bill-comments.yml` | New, edited or labeled issues | Labels website comments `bill-comment`. When an editor adds `accepted`, merges the edit into `website/bill.json`, stars the commenter, and redeploys both copies |
| `laws-followup.yml` | Daily | Reminds whoever took on a repeal case after 30 days without an update |

Commits made by a workflow don't trigger other workflows, so the refresh and comment workflows start the Azure deploy explicitly.

---

## How the main features work

### Lawmaker lookup (`website/assets/reps.js`)

Used on the map page, the Take action page and the embed. A street address goes only to the U.S. Census Geocoder, which returns the congressional district, state senate and house districts, county and city. A ZIP code alone falls back to the ZIP-to-district file. For each senator and representative, the lookup shows:
- a click-to-call button and a 30-second call script;
- a letter that includes the visitor's optional personal story and updates as they type (hand edits are kept);
- the official contact form;
- the district's demographics.

It also drafts letters to state lawmakers (asking states with a related law to strengthen it) and to the city council or county board (San Francisco instead gets a "thank your supervisor" letter). Members load live from `@unitedstates/congress-legislators`.

### Priority heat map

Every county gets a score from 0 to 1. The weights are 30% lynching history (EJI), 30% police killings per resident, 15% race/ethnicity hate crimes per resident, and 25% share of residents who are people of color. Rates are smoothed for small counties and capped at the 95th percentile. Glows are weighted by score², and neighboring glows add up, so red marks regional clusters. Purple rings mark counties that are high on at least 3 of the 4 factors. The full explanation is at [#how-to-read](https://prodataman.github.io/CAREN-Act/website/#how-to-read), and the math at [data.html#score](https://prodataman.github.io/CAREN-Act/website/data.html#score).

Race breakdowns ("63% people of color (Asian 35%)") list groups largest first. They stop once the groups shown add up to half of all people of color, or once both Black and Hispanic have appeared.

### Commenting on the draft bill

- **Commenting:** click a paragraph to propose new wording and/or comment. Comments are saved privately and reviewed by an editor; published ones become public GitHub issues labeled `bill-comment`, and the page lists them live. Your own comment shows as “Awaiting review” on your device until then.
- **Highlights:** paragraphs with comments are highlighted in yellow. Click a comment to see its changes, with removed words in red and added words in green. The bill always shows the approved text.
- **Not posted yet:** if a comment goes through GitHub and the person never clicks **Create**, it exists only in their own browser as *Pending*. **Discard** deletes it.
- **For editors:** adding `accepted` merges the text into `website/bill.json`, keeps the old wording in the paragraph's `history`, stars the commenter and closes the issue. `hidden` removes spam.

### State allies (volunteers)

The [volunteer page](https://prodataman.github.io/CAREN-Act/website/volunteer.html) has a private sign-up form, stored in Azure SQL and visible only to admins, plus a public GitHub sign-up as a fallback. The tile map shows coverage by state from both. The roles are law verifier, case verifier, CDC data exporter, local deliverer, legal reviewer, researcher and history reviewer. The [privacy policy](https://prodataman.github.io/CAREN-Act/website/privacy.html) explains what's collected and how to delete it.

### Learn (education)

[learn.html](https://prodataman.github.io/CAREN-Act/website/learn.html) is the hub, and `module.html?m=<id>` renders each module. All the content lives in **`website/data/learn.json`**: modules (sections, timelines, quizzes, sources), the Source detective quiz, quests, XP values, levels and badges. To add or fix content you edit only that file. The plan and the build phases are in [docs/education-plan.md](docs/education-plan.md).

- **Evidence labels:** every section is labeled *Documented*, *Debated* or *Belief or myth*.
- **XP:** 20 for reading a module, 30 for passing its quiz (80%), and 15–500 for quests, depending on how much the task matters.
- **Automatic quests:** signing up as a volunteer and posting a bill comment from the website award their quests without the honor-system button.
- **Quests:** 42, in six categories: Learn and share, Advocate, Research and verify, Show up for your community, Give your professional skills (pro bono), and Build wealth back home (banking, mentoring, hiring, investing and board seats, beyond donating).
- **Teach-in kits:** `teach.html` lists them, and `teach.html?m=<id>&view=guide|slides|handout` builds each one from `learn.json`. Slides use the arrow keys, F for full screen and A to reveal quiz answers. Discussion questions come from the module's optional `discuss` list plus generic prompts.
- **Fourth label:** `plan` ("Our recommendation") marks campaign advice, as opposed to historical claims.
- **Narration (all 55 English lessons; Spanish for the 10 fully translated lessons):** a **Listen** bar on every lesson page.
  - **Highlighting:** each word is highlighted as it is read, with its sentence shaded.
  - **Controls:** play, seek, speed, and a choice of a **female or male voice**, which is remembered.
  - **Clicking a sentence** during playback jumps there. Hearing a lesson to the end counts as reading it.
  - **Files:** `website/audio/<lang>/<module>.<voice>.mp3` plus a `.json` of sentence and word timings, and `audio/<lang>/index.json` listing the voices per module.
  - **How it's made:** `scripts/narrate.py` uses Piper, an offline text-to-speech engine; no text goes to an outside service.
  - **Word timings** are estimated within each sentence's measured speech, in proportion to each word's phoneme count, because Piper's stock voices don't report timings.
  - **Years** are read as people say them: 1492 is "fourteen ninety-two," 1905 is "nineteen oh five," 2023 is "twenty twenty-three," and the 1830s are "eighteen thirties."
  - **Voices:** female, Kristin (public domain, LibriVox); male, John (public domain, LibriVox).
  - **Other free voices** can be compared at [voices.html](https://prodataman.github.io/CAREN-Act/website/voices.html): Joe and Reza Ibrahim (CC0), Norman (public domain), and LibriTTS-R readers. LibriTTS-R is CC BY 4.0, by Koizumi et al., from LibriTTS/LibriSpeech.
  - **Spanish** (`--lang es`, module 1 so far): female, Claude (`es_MX-claude-high`, Apache 2.0); male, Ald (`es_MX-ald-medium`, Unlicense / public domain). Both are Mexican Spanish.
    - The text comes from `learn.es.json`; only fully translated modules can be narrated.
    - Years are read as Spanish speakers say them ("mil cuatrocientos noventa y dos"), and "EE. UU." is read as "Estados Unidos."
    - Spanish pages load `audio/es/`.
  - **Setup:** `python3 -m venv .venv && .venv/bin/pip install piper-tts lameenc`, then download voices from huggingface.co/rhasspy/piper-voices.
  - **Run:** `.venv/bin/python scripts/narrate.py before-race --voice female=en_US-kristin-medium.onnx --voice male=en_US-john-medium.onnx --label "female=Female voice" --label "male=Male voice"`. A LibriTTS-R reader is chosen with `path.onnx:<speaker>`.
  - **After editing a lesson,** re-run it so the audio matches the text.
  - **Where the audio lives:** in **Azure Blob Storage**, not git: account `carenactmedia`, public container `audio`, resource group `CARENAct`.
    - Files are content-addressed (`<lang>/<lesson>.<voice>.<hash>.mp3`) and cached for a year.
    - Each timing JSON in `website/audio/<lang>/` holds its file's URL in `"audio"`, and the player and podcast feeds read it.
    - **Manifest in GitHub:** [`website/audio/manifest.json`](website/audio/manifest.json) and the readable table [`docs/NARRATIONS.md`](docs/NARRATIONS.md) list every narration with its storage URL, size, length, voice and type (computer or human).
  - **After narrating or aligning:** run `.venv/bin/python scripts/sync_audio.py` to upload and rebuild the manifest, then `scripts/podcast.py`, then commit. Local MP3s are git-ignored.
  - **Cost:** about 120 MB, a few cents a month; the first 100 GB of downloads each month are free.
  - **Encoding:** English lessons are 32 kbps mono MP3, about 76 MB for all 78 files (39 lessons in 2 voices). To regenerate everything: `narrate.py --all --kbps 32 --voice female=... --voice male=...`.
- **Reading list:** `readingList` in `learn.json`, shown at `learn.html#reading`.
- **"Three things everyone should know":** set in `threeThings` in `learn.json` and shown at the top of the hub. Quests are on the honor system for now.
- **Levels:** Listener, Learner, Witness, Ally, Organizer, Changemaker.
- **Badges:** 13.
- **Saving progress:** without an account, progress lives in the browser under a random device ID and is backed up to Azure SQL (`learn_events`). Signing in with Google moves it onto a profile that works on any device and adds a downloadable badge card.
- **State teams:** pick a state and your XP counts toward its total on the leaderboard.
- **Recruiting reviewers:** the volunteer page has a new *History reviewer* role ([volunteer.html#reviewer](https://prodataman.github.io/CAREN-Act/website/volunteer.html#reviewer)).

### Old laws tracker

Repeal is a legislative act, so the tracker never files legal motions or sends anything automatically. It:
1. collects reports through the issue form;
2. waits for an editor to verify each one against the current official code;
3. generates a cover letter and a ready-to-adopt repeal ordinance or bill on [laws.html](https://prodataman.github.io/CAREN-Act/website/laws.html);
4. lets a real resident or an ally's office deliver it;
5. tracks status by label, with 30-day reminders.

---

## Data

`scripts/build_data.py` fetches every dataset from its publisher and writes compact JSON to `website/data/` (needs Python 3.9+, `openpyxl` and `pdftotext`/poppler). Run everything with `python3 scripts/build_data.py`, or a single source with `python3 scripts/build_data.py calls`. The other single-source options are `covenants`, `mwt`, `bjs`, `acs`, `cdc` and `wonder`. If one of the newer sources fails during the weekly refresh, last week's file is kept.

| Dataset | File |
|---|---|
| EJI racial terror lynchings 1877–1950 (county supplement) | `counties.json` |
| Mapping Police Violence, 2013–present | `police_killings.json` |
| FBI Crime Data Explorer hate crimes, located by agency | `hate_crimes.json` |
| Census ACS 5-year B03002 (counties, all races) | `counties.json` |
| Census ACS by 119th congressional, state senate and state house district | `districts.json` |
| Census Gazetteer; ZCTA → 119th district relationship file | `counties.json`, `zip_districts.json` |
| Mapping Inequality HOLC redlining | `redlining.json` |
| Mapping Prejudice racial covenants, 13 counties | `covenants.json` |
| Monroe Work Today lynchings of all races (CC BY-NC 4.0) | `lynchings_all_races.json` |
| "Suspicious person" 911 calls and outcomes, past 12 months: San Francisco, Seattle, New Orleans (add cities in `CITY_CALLS`) | `city_calls.json` |
| BJS Police-Public Contact Survey 2020 | `bjs_contacts.json` |
| CDC/NCHS injury deaths by race and intent; suicide rates by race | `cdc_deaths.json` |
| CDC WONDER state exports (by hand; the site blocks automated access) | `cdc_wonder_states.json` |
| Contested deaths (curated from reputable reporting) | `contested_deaths.json` |
| Communities burned, flooded, seized, bulldozed or gentrified (curated, cited; 34 places) | `destroyed_communities.json` |
| Learn content: modules, quizzes, quests, XP, badges (hand-edited) | `learn.json` |
| Prison farms, convict-leasing sites, unpaid prison labor states, private prison occupancy guarantees, prison labor laws and lawsuits, and published sentencing findings (curated, 24) | `justice_sites.json` |
| Japanese American incarceration camps (10) and major federal Indian boarding schools (16 of 408) (curated) | `history_sites.json` |
| Residual ordinances (curated, cited; the only hand-edited data file besides contested deaths) | `residual_ordinances.json` |

**Not added yet** (see the status column on [data.html](https://prodataman.github.io/CAREN-Act/website/data.html)):
- **Needs an API key:** LegiScan, Congress.gov, Police Scorecard.
- **Files too large for the weekly refresh:** Stanford Open Policing (multi-GB per city).
- **Needs permission:** Sundown Towns database.
- **Needs a volunteer export or a partnership:** ADL H.E.A.T. map, civil-rights voting report cards.

## Contents

- `website/`: the site.
  - **Pages:** `index.html` (map), `act.html`, `county.html`, `embed.html`, `bill.html` + `bill.json`, `deaths.html`, `laws.html`, `history.html`, `learn.html` + `module.html` + `teach.html` (content in `data/learn.json`), `data.html`, `volunteer.html`, `admin.html`, `privacy.html`.
  - **`assets/`:** `site.css`, `site.js` (header, menu, footer, race breakdown), `api.js` (Azure API client), `reps.js` (lawmaker lookup), `learn.js` (Learn progress, XP, badges, quizzes).
  - **`data/`:** generated datasets.
- `server/`: Node.js API and static server for Azure, with `Dockerfile` and `sql/grant-app-identity.sql`.
- `scripts/i18n_extract.py`: lists the English hub strings and what each language spoke is missing.
- `scripts/build_data.py`: data pipeline. `scripts/azure-setup.sh`: one-time Azure permissions.
- `.github/workflows/`, `.github/scripts/apply-accepted.js`, `.github/ISSUE_TEMPLATE/`: automation and issue forms.
- `docs/education-plan.md`: the plan for the Learn section.
- `docs/SF-CAREN-Act.pdf`: the original ordinance, with its legislative history on the last page.
- `AGENTS.md`: how any model or person picks up work. `STATE.md`: current state, next actions and claims. `context.md`: goal, architecture, decisions and legal notes. `devlog/`: history. `skills/`: repeatable procedures.

## About the original ordinance

The San Francisco ordinance (Police Code §637, Ordinance No. 219-20, File No. 200735) makes it unlawful to knowingly cause a peace officer to contact a person with the specific intent to discriminate on the basis of a protected characteristic, such as race, religion or sexual orientation. It creates a civil cause of action for damages of at least $1,000 plus fees, with possible punitive damages.

Supervisor Shamann Walton introduced it in July 2020, after the June 2020 Pacific Heights incident (a couple called police on a Filipino American man chalking "Black Lives Matter" outside his own home) and the May 2020 Central Park call by Amy Cooper about Black birdwatcher Christian Cooper. The Board of Supervisors passed it 11–0 on October 27, 2020. See the [history page](https://prodataman.github.io/CAREN-Act/website/history.html).

## Goal

Make protections against discriminatory emergency calls available nationwide through federal legislation, so the practice is illegal in every city in every state.

## Disclaimer

Map layers use publicly available historical and statistical data for education and advocacy. The priority-score weights are an advocacy judgment, documented on the methodology page. The heat map shows where to prioritize outreach; it is not a count of discriminatory calls, and no national data on those exists. Formal sundown ordinances have been repealed or struck down. Any claim that a specific racist law is still on the books needs verification against the current official code. Always verify with primary sources.
