# SESSION-BRIEF

Paste the block below as the first message in a new chat. Fill in the three `[...]` fields first.
Durable rules, commands and known defects live in `AGENTS.md` — do not repeat them here.

---

```text
Project: F:/Projects/YouTubeDashboardVision
(React 19 + Vite 8 -> Electron 43, portable exe, Git repository: `main` -> `origin`, see AGENTS.md)

The agent is called Helena — use that name (see AGENTS.md).
Working mode: explain first what will change, which files are touched and why -> I approve the plan ->
then write the files without asking again for each individual change. New dependencies, new files, deletions
and config changes outside the plan need a fresh approval. List every touched file afterwards.

State: EMPTY release rebuilt 2026-12-02 13:24 —
D:/yt-dashboard-release/YouTube Dashboard Vision-portable.exe, 93 166 386 bytes (sha256 e6631934…).
The title bar now shows the product name "YouTube Dashboard Vision" (the document title in index.html; before
the change it said "YouTube Dashboard", because Electron uses the page's <title>).
It contains the window clamping to the work area (measured in the exe: 1147×464 DIP at 300 % scaling, i.e.
exactly the work area, was 1147×600 before), the search placeholder "Search categories..." and the export
format's `version: 1` (export: `version` first in the file; importing version 2 is rejected with a toast,
importing a file without a version works) on top of the z-index fix for the mobile menu (`#statsPanel`
`z-index: 40` below 600 px, so the heading and ✕ are not hidden behind the stats bar; verified in the 11:34
build at 500/380/1264 px) and the grid fix (A2 with `min-height: 2lh`): all channel cards equally wide and
exactly equally tall (176 px at 901–1264 px, 164 px at 600/500 px, 144 px at 380 px), no overflow at
380–1264 px (measured via CDP in the 11:34 build, mobile cards scrolled into view so all were rendered).
Isolated profile in the 11:34 build (same code as the new one; its own `%TEMP%` profile, the user's profile
untouched): welcome screen, `<< © >> 2026 Peter Wassmuth: All rights reserved!`, 0 categories, 0 channels,
stats 0/0/0/0, `#recent` = "None", exactly 11 `yt-*` keys with default values (`yt-theme` `"dark"`,
`yt-accent` `"#ff0000"`, `yt-legacy-migrated` `true`), the same state after `localStorage.clear()` + reload,
no console errors, "Create your first category" opens an empty `#catName` and Escape closes without creating
anything, a second launch still gives one window, and `app.asar` has 0 matches for the test channels and
categories.
In the new exe (13:24) the title bar (`MainWindowTitle` = "YouTube Dashboard Vision") and the app starting were
verified; the welcome screen, `h1`, 0 categories/channels, 11 `yt-*` keys and an `app.asar` without test data
were verified in the 13:08 build, whose code is identical apart from the document title.
Custom app icon since 2026-11-30: dark rounded plate, red ring with a wedge-shaped notch, off-white play
triangle and a blue Vision dot. Source `build/icon.svg` -> `build/icon.png` (512x512, no alpha channel) ->
`win.icon` in package.json. Verified by extracting the 32x32 icon from the built exe.
The Category field in Add Channel is now a text field (it used to be an empty dropdown on fresh installs):
type an existing name to reuse the category, or a new one and it is created when the channel is added.
Verified 12/12 in the browser and 5/5 in the exe.
It starts empty (welcome screen, 0 categories, 0 channels). All menu items have been walked through in the exe
(33 checks); the bugs that were found — renaming cut off the first letter, the text size was local per modal
and disappeared on restart — are fixed and verified in the exe. Zoom works, is stored in `yt-zoom` and is
restored on the next start (Ctrl+0 = 100 %). Duplicate-name protection now exists for both renaming and new
categories (categoryKeyFromName). The test data with 42 channels only exists in
npm run electron:build:test and in dev mode (SHIP_BLANK).
Clicking a channel now opens it in the user's regular browser (shell.openExternal + deny), verified in the exe.
The text size is now part of Export/Import and is reset by Reset All (verified in the exe: 20 -> import 22 -> 16).
Reset All (2026-11-30) is no longer a button that wipes everything: it opens a menu (ResetModal.jsx) with eight
checkboxes — favorites, recent, theme + accent, notes, channel order, Vision mode, text size and "Categories &
channels". Nothing is preselected, the primary button is off until something is ticked, "Select all settings"
never touches the content, and only the content row requires confirmation (with a count). Verified in the
release build: 0 selected, favorites only, all settings, content + cancelled/OK confirmation, Escape; an empty
dashboard gives "nothing to delete".
Avatar placeholder (2026-11-30): a channel without a working image shows a circle with a person symbol
(inline SVG, 44x44, the theme's text color) on a faint accent tint (color-mix 12 %) (ChannelCard.jsx; CSS in
components.css, animations.css, vision-mode.css). The card keeps its size and hover zoom/Vision outline follow
along. Verified in the release build with three custom channels (broken URL, empty img, valid image) and
reviewed in a screenshot (dark theme and light theme + Vision Mode).
The copyright line on the welcome screen now has one arrow on each side (<< © >>) instead of three.
All of the above is now in the exe too (rebuilt 2026-11-30 23:46). The Add Channel preview shows
"Image could not be loaded" instead of a broken image when the image URL is dead (verified in the browser).
The zoom text in this brief and in the README has been corrected: the level is stored in `yt-zoom`,
Ctrl+0 = 100 %.
Drag feedback is visible now (the class is set on the card, not on the wrapper), verified in the browser and exe.
The zoom step is +20 % per press (dpr 1 -> 1.2 -> 1.44), verified in the exe.
The theme button cycles dark -> light -> follow system (🌙/☀️/🖥️) and follows Windows changes live; verified.
The app's purpose (the vision) is now in AGENTS.md: it has to work for people with color blindness, for low
vision, for every age, and be free. The regular color choice (🎨 Accent Color) is deliberately free — do not
lock it; it exists so that a color-blind person can pick a color they can see.
Accessibility 2026-11-29: the favorite star is a button (Tab + Enter/Space, aria-pressed), the Vision button has
aria-pressed, channel images have empty alt text, prefers-reduced-motion is respected, and a custom accent color
with weak contrast produces an advisory line instead of being blocked. Verified 29/29 in the browser and 12/12
in the exe.
Untested: reading with a real screen reader (NVDA/Narrator). A visual review in a screenshot has been done for
the avatar placeholder (2026-11-30), not for the whole app.
Most recently fixed (2026-11-29): the service worker is now network-first for navigation with the cache name
`yt-dashboard-v2` (8/8 in the browser; new builds show up immediately, offline still works). The remove button
has aria-label "Remove <channel name>" and is visible on keyboard focus (9/9). Ordering can be changed without a
mouse: tab to the ⠿ handle and press the up/down arrow, with an announcement through a hidden status line
(17/17; 13/13 in the exe).
Mouse dragging is unchanged in the code but has not been retested with a real mouse since the handle became a
button.
Open environment issue: npm run electron:build gives EBUSY on win-unpacked/resources/app.asar when another
program (VS Code) holds the file — build to a temporary folder and copy the exe, see AGENTS.md.
Untested: use over a longer period, and whether the text size does not control the dashboard's channel cards.
Since then I have tested the app manually: [what worked / what broke,
or "not tested yet"].

Next step: [one thing, e.g. "fix that switching category loses the order"].

Rules: Read AGENTS.md first. Change nothing without explaining exactly what and why
and getting my approval. Assume nothing — read the files or ask.
Verify with `npm run build`; run `npm run electron:build` only if I ask for a new release.

Load the current state from the files before you suggest anything.
```

---

## Variants

- **Same day / same matter:** use `freebuff --continue` in the project folder instead — then no brief is needed at all.
- **Several separate matters:** one chat per matter. A new chat means clean context, with no old discussion pulling it off track.
- **Longer sessions:** `/compact` once the chat has grown long, `/export` before you close it.

## Maintenance

Update the `State` line when something durable changes (a new release, a new path). Move anything that lasts
over time — rules, commands, defects — into `AGENTS.md` instead of keeping it here.
