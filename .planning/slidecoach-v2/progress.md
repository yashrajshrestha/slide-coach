# Progress Log — SlideCoach v2

## Session: 2026-06-28

### Phase 0: Scaffold & infrastructure
- **Status:** in_progress
- **Started:** 2026-06-28
- Actions taken:
  - Brainstormed and locked the product design (see task_plan.md + findings.md).
  - Analyzed the source design `SlideCoach.dc.html` and transcribed its UI spec into findings.md.
  - Recorded the plan into task_plan.md / findings.md / progress.md (planning-with-files method).
  - Moved the three planning files into a feature folder: `planning/slidecoach-v2/`.
  - (Scaffolding work — web/, api/, docker-compose — not started yet.)
- Files created/modified:
  - task_plan.md (created)
  - findings.md (created)
  - progress.md (created)

### Phase 1: Frontend UI shell (mock data)
- **Status:** complete
- **Started/Finished:** 2026-06-28
- Actions taken:
  - Scaffolded Vite + React app under `web/` (package.json, vite.config.js, index.html).
  - Built theme system (`theme.js` + `styles.css`), full SVG icon set (`icons.jsx`), Northwind mock data (`data.js`).
  - Ported all 3 screens: `App.jsx` (state machine + header + score ring), `screens/Results.jsx`
    (Slides / Transcript / Coach three-pane + SlideCanvas for 4 slide kinds), `screens/Analyzing.jsx`,
    `screens/Upload.jsx`.
  - Verified in a real browser via Playwright (build clean; 3 panes; 7 coach cards; metric chips;
    card→slide badge + transcript-line highlight wiring; upload→analyzing→results flow; theme tokens).
  - Housekeeping: `.gitignore`, inline SVG favicon (killed the favicon 404 console error).
- Files created/modified:
  - web/package.json, web/vite.config.js, web/index.html, web/.gitignore (created)
  - web/src/main.jsx, styles.css, theme.js, icons.jsx, data.js, App.jsx (created)
  - web/src/components/ScoreRing.jsx (created)
  - web/src/screens/Results.jsx, Analyzing.jsx, Upload.jsx (created)

### Phase 2: Ingestion API
- **Status:** complete (TDD)
- **Started/Finished:** 2026-06-28
- Actions taken:
  - Scaffolded `api/` (venv, requirements, pytest config). Deps: FastAPI, SQLAlchemy 2, psycopg, PyMuPDF, pydantic-settings.
  - TDD (red→green for each): `ingest/transcript.py` (VTT/SRT/TXT parse, timing, WPM, filler counting with
    hyphen-aware word boundaries), `ingest/slides.py` (PyMuPDF PDF/image render+text, PPTX→PDF via LibreOffice,
    KEY guided error), then `models.py`/`db.py`/`config.py`/`service.py` + FastAPI routes in `main.py`.
  - Corrected a test arithmetic error (word miscount → 12 words/72 WPM) rather than the code.
  - Refactored startup to FastAPI lifespan (removed deprecated on_event) — kept tests green + output pristine.
  - Added `Dockerfile` (LibreOffice + uvicorn) and rewrote `docker-compose.yml` to db + api services.
  - ⚠️ Could NOT smoke-test live Postgres / PPTX: Docker daemon was not running. Models use portable column
    types + psycopg installed, so risk is low; flagged as a follow-up (`docker compose up`).
- Files created/modified:
  - api/requirements.txt, requirements-dev.txt, pytest.ini, Dockerfile, .gitignore, .env.example (created)
  - api/app/{__init__,config,db,models,service,main}.py (created)
  - api/app/ingest/{__init__,transcript,slides}.py (created)
  - api/tests/{conftest,test_transcript,test_slides,test_api}.py (created)
  - docker-compose.yml (rewritten: db + api), api/Dockerfile (created)

### Phase 3: Analysis API (Claude)
- **Status:** pending (next)
- Actions taken:
  -
- Files created/modified:
  -

## Test Results
| Test | Input | Expected | Actual | Status |
|------|-------|----------|--------|--------|
| Production build | `npm run build` | compiles, no errors | 38 modules, built in 405ms | ✓ |
| Results renders | load `/` | 3 panes, Northwind slide, 7 cards | 3 panes, h1 "Northwind", 7 card titles | ✓ |
| Metric chips | load `/` | 142 WPM / 23 fillers / 6:42 / 1,184 words | exact match | ✓ |
| Readiness score | load `/` | 78 | 78 | ✓ |
| Card → links | click coach card c1 | slide badge + transcript line highlight + card selected | all true | ✓ |
| Filler underlines | load `/` | wavy-underlined flagged phrases | 6 wavy spans | ✓ |
| Upload screen | click "New" | dropzones + paste + sample + Soon badge + Start | all present | ✓ |
| Analyze flow | click "Try the sample pitch" | upload → analyzing → results | ended on results (3 panes) | ✓ |
| **P2** transcript parse | VTT/SRT/TXT samples | timed segments, WPM, filler counts | 8 unit tests | ✓ |
| **P2** slide ingest | generated PDF/PNG, .key, .pptx (no soffice) | text+PNG per page; guided errors | 6 unit tests | ✓ |
| **P2** API endpoints | multipart create/get/list/image (SQLite) | 201 + persisted + device-scoped + PNG | 7 API tests | ✓ |
| **P2** full suite | `pytest` | all pass, pristine | 21 passed | ✓ |
| **P2** live Postgres + PPTX | `docker compose up` | boots, ingests | ⚠️ not run (Docker daemon down) | ⏳ |

## Error Log
| Timestamp | Error | Attempt | Resolution |
|-----------|-------|---------|------------|
|           |       | 1       |            |

## 5-Question Reboot Check
| Question | Answer |
|----------|--------|
| Where am I? | Phase 0 — scaffold & infrastructure |
| Where am I going? | P1 UI shell → P2 ingestion → P3 analysis → P4 wire-up → P5 ship |
| What's the goal? | Functional SlideCoach v2: React/Vite 3-pane coach + FastAPI/Postgres ingest+AI |
| What have I learned? | See findings.md (design is a non-runnable mockup; full UI spec captured) |
| What have I done? | Brainstormed design, analyzed mockup, wrote the 3 planning files |

---
*Update after completing each phase or encountering errors*
