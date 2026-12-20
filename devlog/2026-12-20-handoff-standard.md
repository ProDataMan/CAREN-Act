# 2026-12-20 · Adopt the shared handoff layout · complete

- Branch `feature/handoff-standard` from main 9f192f4; Claude (Opus 5.5), cloud session started from the phone.
- Owner asked for one handoff layout across AI-Director, SwiftVendingManagementServer, CAREN-Act and Ohana_Belltown so work moves cleanly between phone and laptop and between models. main was the only branch, so nothing else needed merging.
- Added AGENTS.md (project guardrails plus the shared workflow), STATE.md, CLAUDE.md, GEMINI.md, GROK.md, `skills/caren-site/SKILL.md` (the checks.yml steps) and `scripts/resume.sh`. Split context.md: current state and next steps moved to STATE.md; the state snapshot and history moved verbatim to `devlog/2026-11-09-project-history.md`; context.md keeps goal, architecture, data, decisions and legal notes. README docs list updated.
- No files under `server/`, `website/` or `docs/` changed, so merging doesn't trigger the Azure deploy.
- Checks: `scripts/ci/check_data.py` and `bash -n scripts/resume.sh` run locally (results in the session report). Site checks run in CI on push.
- Next: see STATE.md.
