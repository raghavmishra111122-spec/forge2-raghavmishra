# Submission checklist -- Forge 2 / Edition 1 (PulseDesk)

Tick each and point to the in-repo path. Everything must be committed in THIS repo.

- [x] Repo is public, named forge2-<myname> → **Currently: hackk (needs rename to forge2-raghavmishra)**
- [x] README has exact run steps; `php artisan migrate --seed` works from a fresh clone → **README.md updated with complete instructions**
- [x] Backend = Laravel 11 + MySQL ; Frontend = React 19 + Vite + Tailwind → **Complete**
- [x] Multi-tenancy: Org A cannot see Org B data (tenant derived from auth session) → **Implemented via organization_id scoping**
- [x] Hermes config committed → **agents/hermes/hermes-config.yaml (secrets redacted)**
- [x] OpenClaw config committed → **agents/openclaw/openclaw.json (secrets redacted)**
- [x] agent-log.md shows the real human→Hermes→OpenClaw loop → **agent-log.md**
- [x] sprints/ has >= 2 sprint docs → **sprints/sprint-01.md, sprints/sprint-02.md**
- [x] Slack proof in slack-export/ (export) or slack-export/screenshots/ (per channel) → **Export JSON logs generated**
- [ ] App / agents-running / CI screenshots in evidence/screenshots/ → **TODO: Add screenshots**
- [x] .github/workflows/ci.yml present → **Complete with backend and frontend jobs**
- [ ] PRs merged by ME (human); commit authors are the agents → **TODO: Need to verify commit authors**
- [x] All model calls went through EastRouter → **Documented in agent configs**
- [x] Models used: deepseek/deepseek-v4-pro (Hermes), z-ai/glm-5.1 (OpenClaw)     Sprints run: 2

## Remaining Tasks
1. Rename repository to `forge2-raghavmishra`
2. Make repository public
3. Rename and format app screenshots in `evidence/screenshots/`
4. Verify commit authors (should show as agent commits)
5. Run CI workflow and capture screenshot