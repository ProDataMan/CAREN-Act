# 2026-12-28 · Canada and the border learning path · complete

- Branch `canada-path` from main c6be4ad; client: VS Code extension (laptop); model: Claude Opus 5.5
- Goal: the owner lives near the border and has Canadian family; someone in the family repeated the claim that immigrants raise gas prices. Add a section the family can share and discuss. Acceptance: two narrated lessons, a path, flash cards, and CI green. Personal and family details deliberately kept off the site.
- Changes:
  - `website/data/learn.json`: new modules `immigration-economy` (after enforcement) and `canada` (after global-freedom), now 55; path `canada`; quests `local-north-star` and `check-a-claim`; 7 fact checks (`rs-deaths` and `ugrr-number` open; `kamloops-status`, `bill21-scc`, `carbon-tax-drop`, `imm-housing` and `levels-2026` verified).
  - `canada`: slavery in New France/BNA and Emancipation Day; Black Loyalists and the Underground Railroad; school segregation, Viola Desmond, the 1911 order-in-council, No. 2 Construction Battalion, Africville and Hogan's Alley; head tax, Komagata Maru and the removal of Japanese Canadians; residential schools, the Sixties Scoop and the Indian Act; Kamloops as a **debated** section (radar found possible burials, there has been no excavation, and both common mistakes are named); Toronto race-based data, carding, starlight tours, Indigenous incarceration and MMIWG; the Quebec City mosque attack, the London ON attack and Bill 21 (SCC, Nov 2026).
  - `immigration-economy`: gas prices labeled belief/myth (crude oil, refining and taxes; the carbon-tax drop of April 1, 2025; the 2026 oil spike and the federal excise suspension); wages, housing (IRCC/StatCan: 11%) and fiscal effects labeled debated; crime labeled documented (Texas PNAS 2020, Abramitzky); "An old story"; a plan section on talking with family (Kalla and Broockman 2020).
  - `learn.es.json`: Spanish titles, summaries, quests and path. `cards_featured.json`: 9 cards; flash cards rebuilt (808).
  - Audio: both lessons narrated in both voices and synced to Blob; 80 intros re-recorded (lesson numbers shifted); podcast feeds rebuilt.
  - `README.md`: counts and changelog. `scripts/ci/check_pages.js`: both new lessons.
- Checks: `check_data.py` 0 errors, 0 warnings; `check_pages.js` all pages passed (local, 1280 and 390 widths, axe). Links checked; some government sites block automated checks (403), and none returned 404.
- Unfinished: open fact checks `rs-deaths` (NCTR register count) and `ugrr-number`. No Spanish full-text translation.
- Next action: none required for this task. Optional: a French title/summary overlay for Canadian readers.
