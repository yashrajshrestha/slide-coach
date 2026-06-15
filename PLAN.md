# AI Presentation Coach — Creative Monday Build Plan

## Context

The user is presenting **"Effective Leadership Skills"** at their company's Creative Monday
session and wants to build an app instead of clicking through Google Slides. After exploring
several directions, they chose an **AI Presentation Coach** — and (revised) decided the app
should analyze their **written final script** rather than listen to a live rehearsal.

The user pastes or uploads their final talk; the app produces a coaching report — objective,
instant text metrics plus optional AI-generated qualitative judgment and suggestions. This is
on-theme for "Creative Monday" (it visibly shows off what's possible with AI), is reliable as a
live demo (no microphone / browser-permission dependency), and is high-leverage: it coaches the
*substance and writing* of the talk, which matters most for a leadership presentation.

There is no existing codebase — this is a brand-new standalone app in this repo.

## Approach

A **single self-contained `index.html`** — vanilla JS + CSS, no build step, no dependencies.
Two capability tiers so it works out of the box and the AI is a bonus:

- **Free (no API key, fully functional):** paste/upload the script → **in-browser text analytics**
  (word & sentence counts, sentence-length stats, filler words in the text, estimated speaking
  time vs target, approximate reading ease, vocabulary variety) + rule-based tips. All objective.
- **AI Coach (optional):** if the user pastes a Claude API key, send the script + computed metrics
  (+ optional talking points) to Claude for qualitative judgment: strengths, improvements, concrete
  suggestions, leadership-specific notes, one rewritten weak passage, and an overall score.

Single-file delivery is the lowest-friction way to present and share. Visual style: **bold &
creative** but professional — strong type, a calm dark/auto theme, smooth transitions between the
two screens.

## Screens / flow

1. **Setup / Input**
   - Title + one-line instructions
   - Large **textarea** to paste the script + a **file picker / drag-drop** for `.txt` / `.md`
     (read as plain text; `.docx` / `.pdf` are out of scope without a parsing library)
   - **Target duration** input (default 5 min)
   - **Speaking-pace** assumption used to estimate spoken length: Slow ~110 / Normal ~130 /
     Fast ~150 WPM (default Normal)
   - Editable **filler-word list** (prefilled: um, uh, like, you know, basically, actually, so, just…)
   - Optional **Claude API-key** field with a clear note that *the report works without it*
   - **Analyze** button

2. **Report — scorecard**
   - **Estimated speaking time vs target** (word count ÷ chosen pace) with over/under indicator
   - **Word & sentence counts**; average + longest sentence length
   - **Filler words** found in the text: total count, per-word breakdown, and % of words
   - **Reading ease** — approximate Flesch reading-ease score mapped to a plain-language grade
     (label it as approximate)
   - **Vocabulary variety** (unique / total words)
   - **Rule-based tips** (e.g. "3 sentences over 40 words — consider splitting"; "you wrote
     'basically' 9× — cut most"; "~2 min over your 5 min target — trim ~260 words")
   - **AI Coach** section (only if a key was provided):
     - Strengths (what lands)
     - Areas to improve
     - 3 concrete, actionable suggestions
     - Leadership-specific notes (credibility, clarity of the core message, call-to-action,
       opening/closing strength)
     - One rewritten weak passage (original → improved)
     - Overall 1–10 score + a one-line summary
   - Full **script** rendered with filler words and very-long sentences highlighted
   - **Re-analyze** + comparison to the previous attempt (stored in `localStorage`) +
     **Download report** (via `window.print()` to PDF) + a "copy report" button

## Key implementation details

- **Rule-based tier (pure JS, no key):**
  - Word count via whitespace tokenization; sentence split on `.?!` boundaries (handle common
    abbreviations loosely — label sentence stats approximate).
  - Filler count by matching the (lowercased, word-boundary) filler list.
  - Estimated time = words / chosen WPM; compare to target duration.
  - Reading ease ≈ Flesch: `206.835 − 1.015×(words/sentences) − 84.6×(syllables/words)`, with a
    vowel-group syllable heuristic (approximate — labeled as such).
  - Vocabulary = unique / total words.
  - Keep this tier strictly objective (counts/lengths/estimates). Subjective judgment (structure,
    passive voice, tone, persuasiveness) is the AI's job.
- **AI Coach call (optional, raw `fetch` — no SDK in a static file):**
  `POST https://api.anthropic.com/v1/messages` with headers `x-api-key`,
  `anthropic-version: 2023-06-01`, `content-type: application/json`, and
  **`anthropic-dangerous-direct-browser-access: true`** (required for browser CORS).
  Model **`claude-opus-4-8`**, non-streaming, `max_tokens ~4000`. Force structured JSON output so
  the response parses cleanly — via a single tool whose `input_schema` matches the report shape
  (`strengths[]`, `improvements[]`, `suggestions[]`, `leadership_notes`, `rewritten_passage`
  `{original, improved}`, `overall_score`, `one_line_summary`) with `tool_choice` forcing that tool.
  System prompt: "You are an expert presentation & leadership-communication coach…"; user message
  carries the script, the computed metrics, and any talking points. Check `stop_reason` (handle
  `refusal`) and surface API errors (401 bad key, 429 rate limit) inline without breaking the core
  report. (Confirm exact request shape against current Anthropic docs at build time.)
- **API-key safety:** the key lives only in the browser (in memory, optionally remembered in
  `localStorage` at the user's choice) and is never written to disk or committed. Flag clearly that
  a client-side key is fine for a personal tool but shouldn't be shared in the distributed file.

## Files to create

- `~/projects/creative-monday-leadership-coach/index.html` — the entire app (HTML + CSS + JS inline).

## Verification

1. Open the app — either directly (`file://`) or via a local server
   (`python3 -m http.server` in the folder, then `http://localhost:8000/`). No microphone or secure
   context is required for script analysis, so `file://` is fine; document both.
2. Paste a sample script that includes deliberate filler words, a couple of very long sentences,
   and enough text to exceed/undershoot the target — confirm the free report shows correct word &
   sentence counts, WPM-based estimated time vs target, filler breakdown, reading ease, vocabulary,
   and rule-based tips; verify filler words and long sentences are highlighted in the script view.
3. Test file upload with a `.txt` and a `.md` file — confirm the text loads into the analysis.
4. AI Coach path: paste a valid Claude API key, analyze, and confirm the AI section renders the
   structured coaching (strengths, improvements, 3 suggestions, leadership notes, rewritten passage,
   score, summary); confirm the no-key path still produces the full free report.
5. Run twice and confirm the "compare to previous attempt" delta appears; test **Download report**
   (print to PDF) and **copy report**.
6. Edge cases: empty input shows a friendly prompt; bad API key (401) and rate limit (429) surface a
   clear inline error without losing the free metrics; a refusal `stop_reason` is handled gracefully.
