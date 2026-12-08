# Test Grader — Layout refinement v2 (softened Swiss, direction C)

Approved by Mendel Dec 8, 2026 ("Nicer. Do it.") from mockups in
`~/workspace/your_files/test-grader-designs/restyle-v2/`.
Layout and looks only — no logic, grading, or data changes.

## Home
- The five nav rows are gone from home (tests, classes, question bank,
  settings, account live only behind the hamburger menu, where they
  already existed). Home now ends after the demo card and fits on one
  phone screen with no scrolling.
- Top bar: brand name only (subtitle dropped); "English" and the
  hamburger are plain unboxed controls; a 2px ink rule sits under the bar.
- Steps band: equal columns, numerals and labels on shared baselines,
  hairline above and below.
- Demo card: one clear hairline frame (2px ink top edge), eyebrow
  ("מבחן הדגמה"), title, one meta line (class · students · questions),
  link.
- The beige AI-key notice is now one quiet muted line under a hairline
  (same words); the same note also shows in Settings when no key is set.
- Footer is one line; the brand name is no longer repeated there.

## Wizard
- Visible step device: 4 segments, the current one filled ink, the rest
  hairlines, plus "שלב X מתוך 4".
- Fields at 52px height; the Next button sits directly under the fields;
  "מילוי הכל בדף אחד" is a quiet centered link below.

## Review
- Status is one quiet line (no beige box); the score appears once
  ("סך הכל" + one number, `dir="ltr"`) with a 2px ink rule under it.
- Each question's details are two short lines (what was read vs. the key;
  confidence on its own line). The "fix the points" edit row appears
  ONLY on flagged (low-confidence) questions.
- Photos sit in one framed box, full width, big enough to read.
- One primary button ("דוח תלמיד") and one ghost button ("תוצאות"),
  stacked.

## Other screens
- Same discipline: informational notices are quiet lines under a hairline
  (no filled boxes). Genuine error states keep the notice style.
- `dir="ltr"` kept on all scores (RTL bidi fix — do not regress).

## Tests
- Self-test: 36/36 ALL PASS (33 previous + home v2 layout, wizard
  stepbar, review edit-row-only-flagged).
- Phone-size screenshots verified against the approved mockups:
  home, wizard, review.
