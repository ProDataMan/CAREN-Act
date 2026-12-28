# CAREN Act · current state

Replaced at every checkpoint, on main only. History is in [devlog/](devlog/). Workflow and claims rules: [AGENTS.md](AGENTS.md).

**Updated:** 2026-12-28 by Claude (Opus 5.5, VS Code). The status below was last recorded on 2026-11-09, with Learn updates through 2026-12-28 (PR #2, Canada path). Re-check `/api/health` and the live site before relying on it.

## Where things stand

- **Branches:** main only; no open PRs (PR #2, Canada and the border, merged 2026-12-28). main is live on GitHub Pages and Azure.
- **Site and API:** GitHub Pages and the Azure copy are live. Bill comments and feedback are stored in SQL with admin review (since 2026-11-29). Google sign-in is connected but not tested end to end; Facebook sign-in not started.
- **Learn:** live, 55 modules written (10 paths, incl. Government and Canada and the border), all `draft` until a historian reviews them. Full module list and additions are in `website/data/learn.json` and the [history snapshot](devlog/2026-11-09-project-history.md).
- **Content:** no GitHub issues, comments, old-law reports, volunteers or cases yet (as of 2026-11-09).
- **Outreach:** letters to JULIAN and LDF drafted outside the repo, not sent.

## Next actions

1. **Owner:** test a website comment, the admin sign-in and the Learn profile sign-in. The env vars were connected on 2026-11-09.
2. **Owner:** Facebook sign-in (optional, README Step C). Send the outreach letters (Step D).
3. **2027-01-03:** the switch to the 120th Congress is now automatic (README Step E). The owner should spot-check lookups in states that redrew.
4. Seed the old laws tracker: check UNC "On the Books" (NC) and the South Carolina project findings against current codes, and recruit verifiers in each state.
5. Add the signers of the Sept 2026 congressional letter asking DOJ to investigate the hanging deaths as allies on the map.
6. Consider citing the 911-outcome and BJS figures in the bill's findings section.
7. Data follow-ups:
   - more cities in `CITY_CALLS` (Detroit, Cincinnati, Dallas);
   - a one-time Stanford Open Policing extract of search rates by race;
   - ask Tougaloo for the Sundown Towns data;
   - a volunteer to export ADL HEAT and transcribe the civil-rights scorecards.
8. When keys exist:
   - AI letter helper (Anthropic key, Claude Haiku 5.5, about $0.001 per letter, Console spend cap);
   - Open States key for legislator names and a weekly state bill watcher with hearing alerts;
   - Congress.gov key.
9. Open fact checks on `review.html`: rs-deaths, ugrr-number, map-war, rosenwald-share, obama-deportations, trump-o-donnell and earlier ones. The historical-census map layer needs a free Census API key and an NHGIS key stored as repo secrets (`CENSUS_API_KEY`, `NHGIS_API_KEY`).
10. Optional: Spanish translations of `act.html` and the letters, reviewed by a volunteer.
11. **Learn, next steps** (plan in `docs/education-plan.md`). As of 2026-11-10, all 27 modules are written, and the teach-in kits, the year slider and the camp/school layer are built. Remaining:
    - **Most important:** recruit a history reviewer, have them review each module, and change its `status` to `reviewed`.
    - Replace Wikipedia links with primary sources, and add URLs to sources cited only by title.
    - Add the full list of 408 boarding schools (from the Interior report's appendix) and a sterilizations-by-state layer (needs a reliable per-state source, such as Kaelber's site, with permission).
    - Automatic quests for accepted bill edits (gold star) and verified law reports. That needs a link between GitHub identity and Learn profiles.
    - Spanish: translate the full text of the remaining Learn modules into `learn.es.json`, and have a fluent volunteer review everything.
    - Fundraising: a fiscal sponsor or nonprofit first, then a Support page.

## Claims

| Task | Branch | Who | Claimed (UTC) | Expires (UTC) |
|---|---|---|---|---|
| Canada visitors see the Canada path first | canada-default | Claude (Opus 5.5, VS Code) | 2026-12-28 23:45 | 2026-12-29 03:45 |
