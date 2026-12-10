# Changelog — YouTube Dashboard Vision

What changed in each version, newest first, written for the people who use the app rather than for the people who
build it. The measurements behind every claim are in [`docs/verification.md`](verification.md); the defect history
is in [`docs/defects.md`](defects.md).

The version in the tag carries a fourth digit (`v0.1.4.0`) because that is how the milestones are planned. The
`version` field in `package.json` cannot: npm only accepts three parts, so the package reports `0.1.4` and the exe's
`VersionInfo` does too.

## 0.1.4.0 — one dialog design, and a menu that stays usable (2026-12-10)

The dialogs are where channels, notes and settings are entered, so they are the part of the app a user meets most
often. They were also the last part that still looked like a collection of separate windows: each one had its own
sizes between 13 and 15 px, its own spacing and its own idea of where the buttons belonged. For an app built for
readers who need larger text, they were the smallest text in it.

### Every dialog now shares one design

- One frame for all seven dialogs: 720 × 640 px at the default text size, never wider than the window and never
  taller than 90 % of it. Short dialogs keep the same shape, so the space under the content reads as part of the
  window rather than as an accident.
- One typography scale on an 18 px base instead of a different size per element. The height of the window, the
  heading, the labels, the fields and the buttons all follow the A−/A/A+ setting together.
- Larger targets: the A−/A/A+ buttons are 52 × 52 px and their glyphs no longer outgrow them, primary actions are
  52 px tall, text fields 48 px, and the colour swatches 46 px.
- One header with a hairline under it, one action bar at the bottom, and consistent spacing everywhere
  (8/12/18/24/32 px, 36 px padding) instead of numbers chosen per dialog.
- The action bar stays at the bottom edge while the content scrolls, so Reset and Usage no longer push their
  primary button below the fold. Keyboard focus is scrolled clear of that bar.
- Exactly one scrollbar per dialog: the four inner scroll areas are gone.

### The menu keeps its controls reachable

- The text-size row and "Usage" moved into a fixed footer, so a short window with larger text can no longer clip
  them; the item list scrolls on its own, and a fade marks it only while items are still hidden below.
- The menu also breathes at the largest text size, and "Manage Categories" shows as "Manage" so it is the one
  label that no longer wraps — the full name stays as its accessible name and tooltip.
- `prefers-reduced-motion`, Vision Mode, the free accent colour and Ctrl +/−/0 behave as before.

### Known limits

- The app has not been run with a real screen reader (NVDA or Narrator). The `aria-*` attributes and keyboard
  operation are checked in the DOM, which is not the same thing.
- The scrollbar look inside the packaged exe has not been reviewed, and Reset's primary label wraps to two lines
  at the largest text size.

## 0.1.2 — the menu follows your text size (2026-12-10)

- The A−/A/A+ setting grew the dashboard while the menu stayed at 14 px, so the part that navigates was the part
  that stayed small. The menu title, items and "Text size" label now follow the same scale, with long labels
  wrapping inside the fixed sidebar.
- Test builds keep their own Electron profile (`%APPDATA%\youtube-dashboard-vision-test`), so channels added
  while testing can no longer appear in the release as if they had shipped.

## 0.1.1 — the first downloadable build (2026-12-05)

- Backups became reliable: dated file names, a record of the last export, and import protection. A damaged file
  is rejected without touching the dashboard instead of being half-imported.
- An error boundary with the modal focus fix, so a failing render shows a message instead of a blank window.
- MIT license, one app icon, the long documents moved into `docs/`, and the release page with the portable exe
  and `SHA256SUMS.txt`.

## 0.1.0 — infrastructure baseline (2026-12-03)

- The repository itself: `main` as the default branch, line endings pinned with `.gitattributes`, the dependency
  updates, and the versioning and documentation rules this changelog follows. Not a downloadable build.
