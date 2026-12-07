# Code Cleanup Plan

**Goal:** code so clear that anyone can open it and understand it, ending with a
walkthrough in the README.

**Rule for every step:** do it on its own branch, then run `npm test` and
`npm run test:production-contract` before merging.

---

## Step 0 — Finish what's started

- [ ] Merge the `restructure` branch (folders reorganized; all tests pass).

## Step 1 — Remove things that confuse a reader

- [ ] **Rewrite "review-speak" comments.** About 32 files say things like
      "WP2B", "Work Package 1", "Fable review §3", or point to `.REDACTED/` notes
      that aren't in the repo. Replace each with one plain sentence about *why*
      the code is that way.
- [ ] **Clear out root-folder leftovers.** Decide keep / move to `docs/` / delete
      for: `npm-animation-helper-assessment.md`,
      `utilspalooza-core-exported-functions-checklist.md`, `html-explanations/`,
      `future-html-explanations/`, `supporting-docs/utilspalooza.psd`.

## Step 2 — Names that say what things are

- [ ] `core-animations/` → `animations/`. "core" makes it sound like it's part of
      `packages/core`, which it isn't.
- [ ] `pages/createJSON/` → `pages/copyCode/`. The nav already calls it "copy
      code". (Keep the old `/create-json` URL working.)
- [ ] Examples menu: `CreateChecklists` → `ExamplesMenu`, `CheckListDT` →
      `MenuCategory`. They're components, not checklists.
- [ ] `PrimaryCanvas` / `CanvasContainer` → `ExampleStage`.
- [ ] The `CollisionDetectionObject` type is used for *every* formula, not just
      collisions → rename to `FormulaEntry`.

## Step 3 — Remove leftover in-between layers

- [ ] `registry/SiteData.ts` and `registry/animationManifest.ts` are old
      compatibility layers over the registry. Point their callers at the
      registry directly, then delete them.
- [ ] `pages/studio/` mixes two jobs: the Studio page, and the CodePen machinery
      (which Quickstart also uses). Move the CodePen machinery to `src/codepen/`.

## Step 4 — Split the giant files

- [ ] `pages/api/docsManifest.ts` (1,700 lines) → one file per chapter.
- [ ] `pages/studio/pens-examples.ts` (3,000 lines) → one file per group.
      Careful: scripts and tests read this file by path; update them too.

## Step 5 — The README walkthrough (the finish line)

- [ ] **"Follow one animation through the code."** Take Ball Bounce from start
      to finish: the math in `packages/core` → the animation class → its
      registry record → the Examples page → Copy Code → CodePen → the API docs.
      One short paragraph and a file path for each stop.
- [ ] **Folder map:** one line per folder saying what lives there.
- [ ] **"How the tests protect you":** a short list of the drift tests and what
      each one catches.
- [ ] Have someone who's never seen the code read it, and fix whatever they trip on.
