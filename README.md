# Test Grader

A web app for teachers. A teacher makes a test with an answer key, photographs
students' handwritten tests, and the app grades them with AI vision, then shows
results. Hebrew, English, and Yiddish. Hebrew print and Hebrew cursive
(ksav yad) included.

Live site (once the repo exists): `https://mg85-code.github.io/test-grader/`

## Setup

1. **Create the repo.** Mendel creates `mg85-code/test-grader` on GitHub
   (public), then enables GitHub Pages from `main` / root. Push the files in
   this folder.
2. **Firebase rules.** The app uses the shared project `learning-tracker-ca12f`.
   Add the rules in `rules-addition.txt` to the existing Firestore rules
   (the file is a merge-ready addition, not a full ruleset). Until the rules
   are added, the app still works fully signed out, saving to the device.
3. **Teacher AI key.** Live grading calls the Claude or OpenAI API directly
   from the teacher's browser, using the teacher's own key. The teacher pastes
   it in Settings. It is stored only in that browser's localStorage and is
   never synced to Firestore or put in the repo.
   - Claude: https://console.anthropic.com/settings/keys
   - OpenAI: https://platform.openai.com/api-keys
4. **Demo mode.** Without any key, the preloaded demo class and demo Chumash
   quiz grade instantly, so a teacher can see the whole flow first.

## Files

- `index.html` — app shell
- `styles.css` — navy + cream + restrained gold, calm, phone-first
- `app.js` — all logic: accounts, classes, tests, capture, grading, review, results
- `firebase-config.js` — shared Firebase project config (public web key by design)
- `rules-addition.txt` — Firestore rules for `graderUsers/{uid}`

## How grading works

- Each photographed page is sent with the test's answer key to the vision
  model. The prompt tells the model that Hebrew cursive is hard, to transcribe
  exactly what it sees, and to mark confidence low instead of guessing.
- Every answer comes back with awarded points, what was read, confidence
  (high / medium / low), and a short note.
- Low-confidence answers are flagged. The teacher reviews flagged answers
  first and can correct points with one tap.
- Results: per-student totals and breakdowns, class average, most-missed
  questions, CSV download, printable student report.
- Making a test is a 4-step wizard (title, class + language, questions one
  at a time, check it); the old one-page form is still available from step 1.
- Question bank: save questions while making a test and reuse them later.
- Duplicate any test for another class with one tap.
- Batch photo mode: photograph a whole pile of tests, student after student.
- Student progress page: tap any student name to see their grades over time.
- Print a blank test (questions only) or a student report.
- Short answers are graded spelling-tolerantly for Hebrew/Yiddish
  (ksiv malei/chaser, alef/ayin, final letters, niqqud), and a teacher can
  accept a spelling with one tap during review.

## Grading settings

Per teacher, overridable per test in a future pass: points / percent / letter
grades (editable cutoffs), partial credit on or off, rounding, pass mark.

## Self test

Open `index.html?selftest=1` in a browser. It checks the grading math, the
demo grading flow (expected totals: demo student 1 = 60, student 2 = 30,
student 3 = 50 out of 60), JSON parsing, RTL, the feedback message shape,
and demo page rendering, and prints PASS / FAIL in the page.

## Feedback

The menu has a Feedback row. It opens a sheet where a teacher can write
feedback. Messages go to the `feedback` collection of the shared My Apps
project (`my-apps-33331`), with a `[Test Grader]` prefix, the same inbox and
pattern as the Chavrusa Timer and Chitas apps. Sending works signed in or
signed out (anonymous sign-in); the teacher's name, email, and uid are
attached when signed in. If the send fails, the app says so and keeps the
text instead of pretending it was sent.

## Design notes

- Calm first page, one clear main action, everything else behind the menu.
- No explanatory text clutter. Compact, centered, regular-phone layout.
- Hebrew UI by default, full RTL. English toggle in the header.
- No em dashes in app text.
