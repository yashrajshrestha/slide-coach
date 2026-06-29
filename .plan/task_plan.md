# Task Plan

## Goal (demo)
Make the AI coach's talk **title** and **event/context** user-configurable instead of
hardcoded ("Effective Leadership Skills" / "Creative Monday" at index.html:587).

> Demo goal chosen to exercise the command. Re-run `/plan` with your real goal to replace this.

## Phases

- [ ] **P1 — Add inputs.** Add two fields to the form in `index.html`: "Talk title" and
  "Occasion / audience" (text inputs, optional). Wire them into the existing form state.
  - Done when: both fields render, are styled like existing fields, and read on submit.

- [ ] **P2 — Thread values into the coach.** Pass title + occasion into `callAICoach(...)`
  and interpolate them into `userContent` (replace the hardcoded line ~587). Fall back to
  sensible defaults when blank.
  - Done when: prompt reflects user-entered title/occasion; blank inputs keep current behavior.

- [ ] **P3 — Mirror in `.dc` variant.** Apply the same change in `SlideCoach.dc.html` so the
  two variants stay in sync. (Do NOT touch generated `support.js`.)
  - Done when: `.dc` variant has matching fields + prompt interpolation.

- [ ] **P4 — Verify.** Open `index.html`, enter a non-default title/occasion, confirm the
  outgoing request body (or a logged prompt) contains the entered values; confirm free-tier
  metrics still work with no API key.
  - Done when: manual run confirms both, logged in progress.md.

## Dependencies
P2 depends on P1. P3 mirrors P1+P2. P4 last.
