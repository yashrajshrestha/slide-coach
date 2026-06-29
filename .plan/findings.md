# Findings

## Inputs investigated
- `index.html` (874 lines) — the whole app: CSS + vanilla JS, single-file delivery.
- `support.js` (1603 lines) — **GENERATED** dc-runtime (React glue). Header says "do not edit". Not a planning target.
- `SlideCoach.dc.html` (878 lines) — `.dc` component variant of the app.

## What the app does
"The Lectern — Slide Coach": paste/upload a talk script → instant in-browser text analytics
(word/sentence counts, sentence-length stats, filler words, est. speaking time vs target,
Flesch reading ease, vocab variety) + rule-based tips. Optional **AI Coach** sends script +
metrics to the Anthropic API for qualitative feedback.

## Key locations (index.html)
- `analyze(text, opts)` ~line 482 — pure metric computation.
- `generateTips(m)` ~line 521 — rule-based tips.
- `highlightScript(...)` ~line 557 — marks fillers + long sentences.
- `callAICoach(apiKey, text, metrics)` ~line 575 — builds prompt, calls `api.anthropic.com/v1/messages`.
- Response JSON schema defined ~lines 400–417.

## Notable: hardcoded context (the demo goal)
In `callAICoach`, the prompt **hardcodes** the talk title and event:
- line ~587: `...a talk titled "Effective Leadership Skills", being rehearsed for a company "Creative Monday" session.`
This makes the AI coaching wrong for any other talk. Should be user-configurable.

## Constraints
- No build step, no dependencies — keep it single-file vanilla JS.
- `support.js` is generated from `dc-runtime/src/*.ts` — edit TS + rebuild, never edit directly.
