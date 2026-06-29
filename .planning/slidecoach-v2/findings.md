# Findings & Decisions — SlideCoach v2

## Requirements
<!-- Captured from user request + brainstorming -->
- A **fully functional** frontend (not a static mockup), built **frontend-first**, in **React + Vite**.
- Product: a three-pane **coaching workspace**, replacing the old written-script analyzer:
  - **Slides** pane (left): slide viewer + thumbnails; user uploads slides.
  - **Transcript** pane (middle): timestamped transcript of the *spoken* delivery, synced to slides,
    with filler words underlined and WPM flags.
  - **Coach** pane (right): AI cards across 7 categories — delivery, filler, pacing, clarity,
    slide design, structure, alignment — each tied to a slide + transcript line, with apply/dismiss,
    a readiness score, and category filters.
- Upload screen (slides + transcript, drag/drop or paste) and an "analyzing" progress screen.
- Backend: **FastAPI + Postgres**; Claude API key lives **server-side**; sessions persisted per
  **anonymous device ID** (localStorage), no accounts yet.
- Slides accepted: PDF + images now; PPTX via convert; KEY → export-to-PDF notice.
- Transcript accepted: VTT / SRT / TXT.

## Research Findings
<!-- Source mockup analysis — captured because the .dc.html is the spec for the UI -->
- Source design: `SlideCoach.dc.html` (a Claude **design-canvas** export). It is a **high-fidelity UI
  mockup, NOT runnable code** — depends on a `support.js` runtime (`<sc-if>`/`<sc-for>` compiler +
  React-like `DCLogic` base class) that is not bundled. All data is **hardcoded mock**; the AI
  coaching is faked (static cards), there is no real upload/analysis/API call.
- Mock dataset = the "Northwind" seed pitch: 6 slides (title/content/metric/dense kinds), ~9
  transcript lines with timestamps, 7 coach cards. Use this verbatim as Phase-1 mock data.
- UI specifics to reproduce:
  - Fonts: **Inter** (body) + **Geist Mono** (numbers/labels). Dark + light themes via CSS vars;
    accent configurable (`#6366f1` default; options incl. `#14b8a6`).
  - Slide kinds: `title`, `content` (bullets), `metric` (big number + stats), `dense` (2-col bullets).
  - Score ring (SVG, stroke-dashoffset), 7 category colors, card apply/dismiss with a "stage-ready"
    success state when all cards resolved.
  - Transcript: filler words rendered with wavy underline in the category color; clicking a flagged
    span selects the related coach card; "184 WPM" fast-pace chip.
  - Upload: two drop zones (Slides: PDF·PPTX·KEY·PNG·JPG / Transcript: VTT·SRT·TXT), paste tab,
    "Record live voice" marked **Soon**, "Try the sample pitch" CTA, Start gated on having both.
- Original app (`index.html`, 874 lines) already calls Claude with forced JSON via an
  `input_schema` tool and handles 401/429/refusal — reuse that error-handling pattern server-side.

## Technical Decisions
| Decision | Rationale |
|----------|-----------|
| Treat `SlideCoach.dc.html` as UI spec, re-build in React (don't ship the .dc) | It's a non-runnable design-canvas prototype tied to an absent runtime |
| Single Claude call for alignment + cards + score (revisit if needed) | Fewer round-trips; alignment context shared with coaching; split only if accuracy/latency demand |
| Compute filler counts + WPM deterministically server-side | Objective metrics shouldn't depend on the model; feed them in as ground truth |
| Objective report renders even if AI call fails | Preserves the original app's "AI is a bonus" guarantee |
| Let user re-assign a transcript line's slide | AI alignment is best-effort; manual override keeps it usable when wrong |
| (P2) Postgres in prod/compose, SQLite for the test suite (`DATABASE_URL` override) | Hermetic, fast, DB-free-ish tests; models use only portable column types so dialects don't drift |
| (P2) Store slide PNG bytes in the DB (`LargeBinary`), serve via `/api/slides/{id}/image` | Simplest persistence for now; no object store/filesystem to manage at this scale |
| (P2) Normalize every uploaded image to PNG via PyMuPDF | Frontend always receives PNG regardless of source (jpg/webp/etc.) |
| (P2) Filler regex uses `(?<![\w-])…(?![\w-])` (hyphen treated as word char) | So "um-related"/"Submarine" don't falsely count as fillers |
| (P2) Pacing/WPM/talk-time only when transcript is timed (VTT/SRT); null for TXT | Honest metrics — can't infer pace without timestamps |
| (P2) FastAPI `lifespan` (not deprecated `on_event`) for `init_db` | Modern API; keeps test output warning-free |

## Issues Encountered
| Issue | Resolution |
|-------|------------|
| `~/Downloads` unreadable by tools (macOS TCC) | User copied `SlideCoach.dc.html` into the project dir |
| Design link `claude.ai/design/p/...` not fetchable (403) | Only `claude.ai/code/artifact/...` is fetchable; used the copied file instead |
| planning-with-files plugin install blocked by self-modification guard | User installs via `/plugin marketplace add OthmanAdi/planning-with-files` + `/plugin install` themselves |
| (P2) Docker daemon not running → couldn't smoke-test live Postgres / PPTX-via-LibreOffice | Deferred to a follow-up: `docker compose up --build` once Docker Desktop is started; SQLite suite (21 tests) covers logic meanwhile |

## Resources
- Source design (UI spec): `~/projects/slide-coach/SlideCoach.dc.html`
- Legacy plan (superseded): `~/projects/slide-coach/PLAN.md`
- Legacy app (reference for Claude call + error handling): `~/projects/slide-coach/index.html`
- planning-with-files skill repo: https://github.com/OthmanAdi/planning-with-files
- Anthropic Messages API: `POST https://api.anthropic.com/v1/messages`, model `claude-opus-4-8`,
  `anthropic-version: 2023-06-01`, forced-JSON via a tool + `tool_choice`.
- Slide ingestion: PyMuPDF (`fitz`) for PDF render+text; headless LibreOffice for PPTX→PDF.

## Visual/Browser Findings
<!-- Captured as text because the .dc.html / mockup is multimodal UI content -->
- See "Research Findings" above — the full mockup (layout, screens, data, styling, interactions)
  has been transcribed there so the visual spec persists without re-reading the .dc.html.

---
*Update this file after every 2 view/browser/search operations*
*This prevents visual information from being lost*
