# Task Plan: SlideCoach v2 — live-rehearsal presentation coach

> Supersedes the legacy `PLAN.md` (a written-script analyzer). The product is pivoting to a
> three-pane coaching workspace driven by uploaded **slides + a spoken-delivery transcript**.

## Goal
Build a fully functional SlideCoach v2: a React + Vite frontend (three-pane Slides / Transcript /
Coach workspace) wired to a FastAPI + Postgres backend that ingests slides and a transcript,
uses Claude to align transcript→slides and produce categorized coaching cards + a readiness score,
and persists sessions per anonymous device.

## Current Phase
Phase 2 complete → ready for Phase 3 (Analysis API / Claude). Open follow-up: run `docker compose up` to verify Postgres + PPTX path once Docker daemon is running.

## Phases

### Phase 0: Scaffold & infrastructure
- [x] Vite + React app skeleton (`web/`)
- [ ] FastAPI app skeleton (`api/`) with `/api/health`
- [ ] Postgres + docker-compose (web, api, db); nginx reverse-proxies `/api` → api
- [ ] `ANTHROPIC_API_KEY` wired via env (server-side only, never shipped to browser)
- **Status:** in_progress (web skeleton done as part of Phase 1; api/docker deferred to P2+)

### Phase 1: Frontend UI shell (frontend-first, mock data)
- [x] Port the design's 3 screens to React: Upload, Analyzing, Results (3-pane)
- [x] Pixel-faithful styling (Inter/Geist Mono, dark/light theme, accent), SVG icon set
- [x] Drive entirely from the hardcoded "Northwind" mock data so it's demoable early
- [x] Interactions: slide nav/thumbnails, transcript↔slide selection, card apply/dismiss, filters, score ring
- **Status:** complete (verified in browser: 3 panes, 7 cards, metric chips, card→slide/transcript wiring, upload→analyzing→results flow)

### Phase 2: Ingestion API
- [x] Slide upload → render each slide to image + extract text via **PyMuPDF**
- [x] PPTX → headless LibreOffice → PDF → same pipeline; KEY → "export to PDF" notice
- [x] Transcript parse: VTT/SRT keep timestamps (→ real WPM/pacing); plain TXT degrades gracefully
- [x] Persist raw inputs (slides, slide text/images, transcript segments) keyed to `device_id`
- **Status:** complete (TDD: 21 tests green. Built: ingest/transcript.py, ingest/slides.py, models/db/service, FastAPI routes, Dockerfile + compose db/api.) ⚠️ live-Postgres + PPTX-via-LibreOffice unverified — Docker daemon was down; run `docker compose up` to confirm.

### Phase 3: Analysis API (Claude)
- [ ] One structured call (`claude-opus-4-8`, forced-JSON via tool schema)
- [ ] Output: `readiness`, `alignment[]` (lineId→slideId + confidence), `cards[]` (cat/slideId/lineId/title/body/action), `metrics`
- [ ] Deterministic filler counts + WPM computed server-side and fed to the model
- [ ] Error handling: 401 / 429 / refusal → clean errors; objective metrics still render if AI fails
- [ ] Persist results (sessions/slides/lines/cards tables)
- **Status:** pending

### Phase 4: Wire frontend to backend
- [ ] Replace mock data with real upload → ingest → analyze → results flow
- [ ] `deviceId` generated + stored in localStorage, sent on every request
- [ ] History list, re-run, export; let user re-assign a line's slide when AI alignment is wrong
- **Status:** pending

### Phase 5: Polish, verify, ship
- [ ] End-to-end verification against the Verification checklist (see findings.md)
- [ ] Dockerize end-to-end; confirm `docker compose up` runs the whole stack
- [ ] Update README/docs; note the pivot from PLAN.md
- **Status:** pending

## Key Questions
1. Will AI-inferred alignment be accurate enough? — Mitigation: surface confidence + let user re-assign a line's slide.
2. How to handle plain-text (untimed) transcripts for WPM/pacing/talk-time? — Degrade those metrics with a clear note; require VTT/SRT for full pacing.
3. PPTX/KEY ingestion reliability across the LibreOffice path? — Validate early in Phase 2; KEY falls back to "export to PDF."
4. Is single Claude call enough for alignment + cards + score, or split into two? — Start single; split if accuracy/latency demands.

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Pivot to slides + transcript coach (supersede PLAN.md script analyzer) | User-provided design defines a much richer live-rehearsal product |
| React + Vite frontend | User choice; matches the design's React-style component structure |
| Build frontend-first with mock data, then wire backend | User wants frontend first; gives a demoable artifact early |
| FastAPI + Postgres backend | User choice; clean async API + relational persistence |
| API key server-side only | Removes the client-side-key weakness in the original app |
| Anonymous device ID scoping | Persistence without accounts; easy to add real accounts later |
| AI-inferred transcript→slide alignment | No slide-change timestamps needed; works with pasted text; reuses the AI call |
| PyMuPDF for slide render+text; LibreOffice for PPTX | Single lib gives both image + text; covers realistic formats; KEY degrades to PDF export |
| claude-opus-4-8, forced-JSON tool schema | Strongest model; structured output parses cleanly |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
|       | 1       |            |

## Notes
- Update phase status as you progress: pending → in_progress → complete
- Re-read this plan before major decisions (attention manipulation)
- Log ALL errors - they help avoid repetition
- Never repeat a failed action - mutate your approach instead
- The full design rationale and the source mockup analysis live in findings.md.
