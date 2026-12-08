# Test Grader — UX simplification + feature round ("Add all")

Staged Dec 8, 2026. NOT pushed. Base: repo head `c6d64fad` (stats commit) —
staging `app.js` is exactly head + the changes below, `styles.css` is head +
the changes below. No other files changed. Push after the feedback/dashboard
commits land (they already have: feedback `6a7891de`, stats `c6d64fad`).

## Part 1 — Simpler, clearer

- Home: one big navy "Grade a test" button, a 3-step strip (Make the test /
  Photograph it / See the grades), and the demo test as a card on home.
  The old "How it works" paragraph block is gone.
- Test creation is a 4-step wizard (Title → Class + language → Questions
  one at a time → Check it) instead of one big form. The old one-page form
  is still there as "Fill in everything on one page" (`testEditFull` route).
- Results: grade shown big and simple first; details only on tap (unchanged
  behaviour, kept). Flagged answers now say why in one line:
  "The writing was hard to read."
- Plain words: "Download results" (was "Download results as CSV"),
  photo hint shortened to "Straight on, in good light.", API note shortened
  to one line, demo note shortened. No paragraph-length instructions left
  in the app. No em dashes in app text (styles.css keeps one pre-existing
  em dash in a CSS comment only).

## Part 2 — New features

1. **Duplicate test** — "Use again for another class" on the test page;
   pick a class, one tap copies the test with all its questions.
2. **Question bank** — save any question to the bank while making a test
   ("Save to bank"), pick bank questions while building ("From question
   bank"), and a bank page (menu + home row) to see and remove saved
   questions. Stored in `state.bank`, synced like the rest.
3. **Student progress over time** — tap any student name (class page or
   test page) for their page: average + every graded test with its grade.
   Simple list, no charts.
4. **Batch photo mode** — "Photograph a pile" on the test page (and on the
   capture page). Goes through the class list in order: photograph, next
   student, no leaving the camera flow. Finish shows how many were
   photographed, with "Grade all now" or "Later".
5. **Print blank test** — printable clean test (questions only, no answers)
   from the test page, with name/date lines and checkboxes. Print CSS hides
   the app chrome; the student report prints cleanly too.
6. **Parent report** — the existing student report, now print-ready via the
   same print CSS.
7. **Hebrew/Yiddish spelling-tolerant grading** — short answers now match
   through `matchFill`: niqqud stripped, final letters normalised,
   ksiv malei/chaser (extra or missing yud/vav), and alef/ayin swaps all
   count as the same answer. The live AI prompt carries the same rule.
   During review, a wrong short answer gets a one-tap "Accept this
   spelling" button: it adds the read spelling to the question's alternates
   and fixes the points.

## Tests

- Self-test (`index.html?selftest=1`): **33/33 PASS** — 14 original,
  17 new (7 matchFill cases, duplicate, bank add/remove, home steps,
  wizard/batch/print/student render, progress averages s1=100 / s2=50),
  2 stats (visit-once, bump-safe-offline, from the stats commit).
- Real-Chrome (playwright-core, system Chromium) walkthroughs verified:
  home, wizard steps 1–4 with a question added, batch, student page,
  print test, bank, duplicate, accept-spelling (30 → 40, alternate saved),
  wizard edit of an existing test (title prefilled, 5 questions listed),
  one-page form still renders. Screenshots in
  `~/workspace/your_files/test-grader-shots/ux/`.
- Note: plain `chrome --headless` and jsdom cannot boot this app in this VM
  (jsdom throws a spurious `$(...).addEventListener` error at boot even
  though the element exists; direct Chrome exits instantly). Real Chrome
  via playwright-core CDP works and is the reliable harness here.

## Still unproven (unchanged)

- Live AI grading with a real teacher key; first real feedback message;
  Firebase sign-in/sync end to end. Same as before this round.
