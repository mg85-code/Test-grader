# Speed pass 2026-12-17

Live site optimized with no features removed:
- Service worker (`sw.js`): HTML network-first (new deploys show next open),
  all other same-origin files stale-while-revalidate (instant repeat loads).
- Long cache headers for JS/CSS/images in `firebase.json`; HTML and `sw.js` no-cache.
- Scripts deferred / preloaded; asset URLs carry `?v=sp1` so long caching is safe.
  Bump the version query when shipping changed JS/CSS.
- The deployed JS/CSS/inline code is minified at deploy time (terser/clean-css);
  this repo keeps the readable source. Re-minify on deploy to keep the size win.
