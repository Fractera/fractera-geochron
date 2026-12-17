# Step 1 — Analyse the product quiz

Asked: the core's main agent created this element for the architect's request (`development-docs/pre-steps/17-12-2026_17-10-00.md`) and
drafted its product quiz from everything it knew (`development-docs/product/quiz.json`). Development starts here (node step 736) — and
only on your person's word: he leads this element himself, step by step.

Serves: none

## Substeps

1. Read `development-docs/product/quiz.json`, the request in `development-docs/pre-steps/` and your person's materials in `study/`
   (outside git) — nothing else yet: no code, guards or scripts. Pass: main.
2. Enough to build its first stage → plan step 2 by the skill `use-development-docs` (the items of the quiz's stage 1, its `Serves:` and
   `Stage:` lines) and give your person the three confirming lines; the plan waits for his «yes». Pass: main.
3. Not enough → every question into the quiz's `openQuestions` (`Q-NN`), then ask your person in your own bot, one question at a time.
   Pass: main.
4. Close: `steps-done/1.md` and `current-step.md` in one commit. Pass: main.

## Done when

- step 2 is planned and waits for the «yes», or the questions are with your person;
- `npm run check:product` and `npm run check:dev-docs` are green.
