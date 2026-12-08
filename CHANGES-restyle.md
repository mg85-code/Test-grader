# Restyle: "סדר" (Order), softened — Dec 8, 2026

Mendel picked direction C from the three mockups (A "הדף" disliked, B "המחברת"
okay but messy) but said C as mocked up was "too bold, too intense".
This round keeps C's bones and takes the intensity down. Full visual restyle;
no logic or feature changes.

## Softening choices (vs the dir-c mockup)
- Headline: Heebo 900 at 44px -> Heebo 700 at 36px (32px on small phones).
  Confident, not shouting. One small brick square after the headline instead
  of a full red stop.
- Black #111111 -> soft ink charcoal #26221e for text, rules, and buttons.
- Red #e30613 -> muted brick red #a03a28, used sparingly: the 01 numeral,
  the brand-name period, the headline square, the demo-link underline, the
  "demo" pill, flagged-answer borders. Nothing else is red.
- The giant full-red button is gone: the main action is a deep ink button
  with paper-white text.
- Numerals 01/02/03: 34px/900 -> 24px/700. Present, not screaming.
- White #ffffff -> whisper-warm paper #fdfcf8.
- Kept from C: strict grid, hairlines instead of boxes, square corners,
  flush-start type, tabular numbers, zero decoration, no shadows, no gradients.

## What changed
- `styles.css`: full rewrite in the softened-C language. Cards became flat
  hairline sections; pills, inputs, buttons, menu rows, notices, feedback
  sheet, and print views all squared off and re-toned. Frank Ruhl Libre is
  out; Heebo (400/500/700/800) is the only voice.
- `index.html`: font link swapped to Heebo.
- `app.js`: brand name follows the UI language (בודק מבחנים / Test Grader);
  home headline is now the action phrase ("לבדוק מבחן" / "Grade a test");
  step numerals are 01/02/03; demo page canvas and menu dropdown re-toned
  to the new palette. No logic touched.

## Verification
- Self-test: 33/33 ALL PASS (headless Chromium, local file URL).
- Phone-size screenshots reviewed in
  `~/workspace/your_files/test-grader-shots/restyle/`: home-he, home-en,
  wizard, tests, test-detail, review. Home reads calm at first glance.
- Note: in this VM's Chromium, Google Fonts is blocked by the egress proxy,
  so screenshots used locally downloaded Heebo woff2 files injected into the
  page. On a real device the app loads Heebo from Google Fonts as usual.
