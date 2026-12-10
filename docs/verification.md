# Verified and unverified — YouTube Dashboard Vision

What has actually been measured — with dates, builds, viewports and pass counts — and what has never been run.
This is the evidence behind every "verified" claim elsewhere in the documentation: a green `npm run build`
proves that it builds, not that the app works.

- Instructions, current behaviour and the open defects are in [`AGENTS.md`](../AGENTS.md).
- Defect numbers ("defect 16") refer to [`docs/defects.md`](defects.md).
- Entries are kept as they were written. Dates and measurements are history, not current state; where an
  artifact is named, it is the build that was current on that date.
- The export format and the backup routine are described in `AGENTS.md`; the passes that measured them are
  collected below with the other runs.

Run 2026-11-28 – 2026-12-05. Electron and the exe were run with an isolated profile (`--user-data-dir` in
`%TEMP%`). Paths in this section that point outside the project are historical: everything built before
2026-12-04 went to a release folder outside the repository; builds now go to `release/` and `release-test/`
inside the project. The user's real profile was untouched.

### Clean first start and the local profile, 2026-12-05 (v0.1.1 release exe)

- Reported: the downloaded v0.1.1 exe opened with the owner's own channels. The build is not the source:
  `dist/index.html` and `release/win-unpacked/resources/app.asar` have 0 matches for the test channels
  (`Britec09`, `LearnLinuxTV`, `ufo disclosure`) and contain the welcome text.
- Source: Electron stores `localStorage` in `%APPDATA%\youtube-dashboard-vision`, and earlier dev/test runs had
  filled that profile. Reproduced against the same release exe with a **copy** of the profile
  (`--user-data-dir` in `.verify-tmp`, the real profile untouched): no welcome screen, 11 channel cards, and
  stats "11 Channels / 0 Favorites / 8 Recent / 3 Categories", with 11 custom channels and 3 custom categories
  in storage. The same exe with an empty profile showed the welcome screen, 0/0/0/0 and the 11 `yt-*` keys.
  The channels therefore came from the local profile, not from the download.
- Fix (root cause): the test build and `electron .` had the same app identity as the release, so Electron used
  one profile for all of them. `electron/main.cjs` now sends everything that is not the packaged release
  (`!app.isPackaged`, or `testBuild` from `build.extraMetadata`) to
  `%APPDATA%\youtube-dashboard-vision-test`; `electron:build:test` passes `-c.extraMetadata.testBuild=true`.
  The release keeps the normal path, so no user data moves and the public build is unchanged.
- The filled profile was moved (not deleted) to
  `%APPDATA%\youtube-dashboard-vision-backup-2026-12-05`.
- Measured after the change: `vite build --mode test` + `electron .` opened 42 test channels with
  `youtube-dashboard-vision-test` created and no personal data in it; the release exe started normally (no
  `--user-data-dir`) showed the welcome screen, 0/0/0/0, and created a new, empty
  `youtube-dashboard-vision`. A packaged `--dir` build with the test flag had 1 match each for `"testBuild"`
  and `youtube-dashboard-vision-test` in `app.asar`, and 0 for the test channels. `npm run build` exit 0;
  `dist/index.html` 282.60 kB with 0 test channels and the welcome text.
- Not verified: the packaged test exe was not started (only its `app.asar` was checked), and the published
  v0.1.1 binary still contains the old `main.cjs`. That changes nothing for a new user, because the release
  path and the empty build are untouched.

### First release build and first start, 2026-12-05 (v0.1.1, portable exe)

- Version bump to 0.1.1 in `package.json` and the root of `package-lock.json` (commit `5b65ac6`); nothing else
  in the app changed.
- `npm run build` exit 0: `dist/index.html` 282.60 kB (85.23 kB gzip), 0 matches for the test channel names.
- `npx electron-builder --win portable` exit 0 → `release/YouTube Dashboard Vision-portable.exe`,
  93 689 632 bytes, sha256 `435fd652b3338039d88d49e8c5c542a4a3f01d5284383b264aa5dcd17b57ca5d`. The build log has
  no "default Electron icon is used" and no errors, so the icon came from `public/app-icon.png`.
- Version resource read from the exe: ProductName "YouTube Dashboard Vision", ProductVersion and FileVersion
  `0.1.1`, CompanyName "Peter Wassmuth".
- `app.asar` (8 061 031 bytes): 0 matches for `Britec09` and one for the welcome text, so the packaged app is
  the empty release build.
- First start with an isolated profile (`--user-data-dir` in `%TEMP%`): the window opened, its title bar read
  "YouTube Dashboard Vision", and the app created its own profile directory there.
- Release assets: the exe (93 689 632 bytes, asset id 835971370) and `SHA256SUMS.txt` (104 bytes, asset id
  836002929). Both were downloaded again on 2026-12-05 as a signed-out visitor (no token, no cookies) from
  `releases/download/v0.1.1/` into an empty folder: `HTTP 200`, 93 689 632 and 104 bytes, and
  `sha256sum -c SHA256SUMS.txt` printed `YouTube-Dashboard-Vision-portable.exe: OK` (exit 0). The hash also
  equals the local build's `sha256sum` and GitHub's own `digest` (`sha256:435fd652…`).
- Announcement: Discussions → Announcements post
  [2](https://github.com/peterwassmuth/youtube-dashboard-vision/discussions/2), created through the GraphQL
  `createDiscussion` mutation on 2026-12-05; the API returned its URL and category, and the public page
  answered `HTTP 200`. The first version spelled the card handle with the `⠿` glyph, which GitHub's font
  substitutes for something else, so the text now says "drag handle"; the served HTML and a new screenshot
  both show the new wording.
- Rendered pages, viewed as a signed-out visitor in headless Chrome (1280 px, screenshots): the repository
  page shows the README with the **Download** heading, the v0.1.1 link, both commands and the hash; the
  release page shows the notes, the "Latest" badge, `v0.1.1` and the commit, plus "Assets" (the list itself
  loads lazily and was not expanded in the screenshot — the API lists the two uploads); the announcement
  renders in Announcements with its title and body. On the release page GitHub notes "1 commit to main since
  this release", which is the documentation commit `2dce894` made after the tag.
- Not verified: the contents of that window in this build (it was not clicked through; the app code is
  identical to the 2026-12-04 11:11 build that was), the same exe started on another machine, and the
  SmartScreen behaviour there.

### Full regression, 2026-12-03 (Chrome 158 headless, fresh profile, 133 checks)

- Dev server (42 channels, 10 categories), 42/42: structure and the 11 `yt-*` keys, search (category level),
  the theme cycle including the stored value, 15 accent swatches, the contrast hint (1.4:1 for Yellow in light
  mode, none for Blue), Vision Mode (`aria-pressed`, `body.vision-mode`, `#09f`), the favorite star (button,
  `aria-pressed`, storage, stats, both toast texts) and the Favorites filter, a channel click recording Recent
  without navigating, keyboard reordering (ArrowDown/Up, status line, focus restored, `yt-channelOrder`), no
  console errors.
- Dev server, modals and data flows, 55/55: New Category (empty name, emoji, key), Add Channel (manual fallback
  with `fetch` stubbed to fail, preview image note, empty category message, reuse of a typed category), Manage
  Categories (counts, rename, built-in refusal, duplicate refusal, delete with confirmation), Notes (create,
  edit, delete, title required), the Reset menu (8 rows, nothing preselected, Escape clears, favorites-only
  reset leaves content), Export (`version` first, all 12 fields), Import (version 2 refused, invalid JSON,
  valid file applied and persisted), layout at 360–1920 px (no horizontal overflow, 1/4 columns, menu toggle),
  `prefers-reduced-motion`, and a button/`aria` audit (no `div` with a click handler), no console errors.
- Empty product build (`vite preview` of `dist`), 24/24: welcome screen and copyright line, 0 categories and
  channels, 11 `yt-*` keys, first-run button opening New Category, Escape, first category with empty state, the
  manual Add Channel path, avatar fallback, duplicate `🎵 Music` refused, persistence across reload, theme
  cycle, Vision accent, Export, and a content reset returning the welcome screen. `dist/index.html` has 0
  matches for the test channels.
- Usage texts (defect 29), product build via `vite preview`, 12/12: welcome screen renders, the Usage modal
  opens, the five corrected strings are in the DOM, the old "Search and filter channels" wording is gone, the
  tips list still has 5 rows, Escape closes the modal, no console errors.
- Not verified in this pass: Electron-only behaviour (zoom steps, window clamping, external links). `main.cjs`
  and those paths were not changed and were last measured 2026-12-02. Also still unverified: a real screen
  reader, a physical 1366×768 panel, and mouse dragging.

### Usage text and Add Channel fallback budget, 2026-12-04 (Chrome 158 headless, `vite preview` of the product build, 26/26)

- Usage modal: both places name `allorigins.win`, `corsproxy.io` and `codetabs.com`, and "nothing is sent to
  any server" no longer occurs anywhere. The modal stays inside the viewport with no horizontal overflow, and
  the long tip line wraps instead of overflowing at 1280 px, at 380 px and with the text size raised from 16 to
  22 px. Close is reachable after scrolling to the bottom, and there are no console errors.
- Fallback budget: `fetch` was replaced inside the page by a stub that never resolves but rejects on `abort`,
  so the component's own timers were measured. The first attempt was aborted after 8 007 ms, the second after
  4 001 ms, no third request was started, and the manual form appeared 12 887 ms after typing (800 ms debounce
  + 12 s budget). The stub's log showed calls to `api.allorigins.win` and `corsproxy.io` only. One earlier run
  with the proxies held open through CDP `Fetch` measured 12 903 ms, so the real request path hits the same cap.
- Not verified: a deliberately slow but working proxy (the budget must not cut off a success that is merely
  late), and the exe, which has not been rebuilt and does not contain the change.

### Equal card heights, 2026-12-04 (Chrome 158 headless, dev build and `vite preview` of the product build)

- 42 real channels, 24 combinations (360–1920 px × 16/20/24/28 px): 0 uneven rows, 0 horizontal overflow,
  0 names wider than their box. The document height was unchanged at every combination measured before the
  fix (901/16 4 039 px, 1280/16 3 938 px, 1280/28 4 813 px); at 360 px it was identical with the rule
  disabled inline (8 826 px both).
- 200 seeded channels, 45 combinations (360–1920 px × 12/16/20/24/28 px): 0 uneven rows, 0 horizontal
  overflow, 0 cards past the right edge, 0 names wider than their box. At 1280 px the document height stayed
  10 302 px at 16 px and 13 493 px at 28 px. The `content-visibility` height drift while scrolling is
  unchanged (418 px at 16 px, 2 509 px at 28 px).
- The row with the real 33-character name at 901/16 measures [212, 212, 212, 212] px; at 1280/16 every card is
  176 px, as before.
- Keyboard reordering: ArrowDown moved Grant Cameron after Preston Dennett, focus returned to the same handle,
  the status line said "Moved Grant Cameron to position 2 of 10" and `yt-channelOrder` was written; ArrowUp
  restored the order. Tab reached the remove button in 17 steps with opacity 1, `:focus-visible` and
  "Remove Grant Cameron". Hover still scales the card to 1.05 and returns to none; the reorder handle and the
  remove button stay inside the card.
- Vision mode: the designed 2 px neutral card border, 0 uneven rows. Cards are 4 px taller (180 vs 176 px)
  with and without the rule, so that is pre-existing. At 360 px the rule changed no height.
- `npm run build` passed (265.65 kB, the usual `html5-*.png` note).
- Not verified: mouse dragging (the wrappers were not touched, but drag was not exercised), the exe (not
  rebuilt), and a visual review on a screenshot.

### Dashboard text size (1.2, 2026-12-04) (Chrome 158 headless, dev build and `vite preview` of the product build)

- `useFontSize.js` sets `--ui-scale` (`stored px / 16`) on `<html>` at module load and on every change, so a
  saved size applies before the first paint. `:root` declares the 1 fallback in `variables.css`. The dashboard
  scales channel names, category titles, the Recent bar, the empty-category message, the welcome heading, text
  and button, and `h1`. The stats bar, search field, toasts and modal chrome keep their fixed sizes; modal
  content already scales through its own inline `fontSize` from the same `yt-font-size`. The sidebar menu
  follows the setting since 1.2 as well (see the next section).
- The controls sit in the sidebar between Vision and Usage: a visible “Text size” label, A− / A / A+ using the
  existing `.font-btn`, and a hidden `role="status"` line. Bounds are 12/28 with a “Minimum/Maximum text size”
  announcement instead of a silent no-op; A resets to 16. The buttons are `<button>` elements with `aria-label`
  and `title`, the group has `role="group"` and `aria-labelledby`. In light mode the sidebar stays dark, so
  `.sidebar .font-btn` and the label are explicitly white.
- Mobile uses the existing bases: channel name 15 px, category title 16 px and Recent 14 px; `h1` is 18 px at
  ≤380 px and 32 px from 381 to 600 px. At 360 px and 28 px text that gives 26.25 / 28 / 24.5 / 31.5 px. The old
  `h1` rule at ≤380 px was `18px !important` and could not scale; it is now
  `calc(18px * var(--ui-scale)) !important`. The legal `first-run-copy` line intentionally stays at 11 px.
- `h1` is scaled on purpose: at 28 px it becomes 56 px (31.5 px at ≤380 px), which keeps the 56 / 42 / 28
  hierarchy instead of leaving the 32 px title smaller than 42 px category titles. The header grows by 75 px at
  1280, 93 px at 901 (title wraps to two lines) and 53 px at 360 (two lines), with no overlap with the stats
  bar and no horizontal scroll.
- Measured 200 seeded channels plus the 42 test channels (242 cards, 15 categories), 45 combinations
  (360–1920 px × 12/16/20/24/28 px): 0 uneven rows, 0 horizontal overflow, 0 cards past the right edge, 0 names
  wider than their box, 0 `h1`/stats overlaps, 0 category-title overflows.
- Controls, 15/15: at 16 px `--ui-scale` is 1 and h1/name are 32/16; A+ gives 18 px / 1.125 / h1 36, all three
  buttons have their labels and titles, the status is `role="status"` + `.sr-only`; 28 and 12 are enforced with
  their messages; A returns to 16; a real reload at 20 px keeps 20, 1.25 and h1 40.
- Keyboard and data flows, 10/10: Tab from Vision reaches A−, A and A+ in order with a 3 px `:focus-visible`
  ring; Space activates A+ (16 → 18); Vision Mode gives the buttons a 3 px border with a white label; the Notes
  modal's A+ changes the dashboard live (18 → 20, `--ui-scale` 1.25, `yt-font-size` 20); Import of
  `{version:1, fontSize:24}` applies 24 / 1.5 and shows its toast; Reset with only “Text size” selected returns
  16 / 1 and closes the modal.
- Mobile and welcome, 10/10: at 360×600 with 28 px, `h1` is 31.5, there is no horizontal scroll, the menu opens
  and A−/A/A+ are reachable after scrolling (452–520 px, inside the 600 px viewport); tapping A+ keeps the
  drawer open (16 → 18 stored, channel name 15 × 1.125 = 16.875); the product build's welcome screen at 28 px
  has h2 38.5, body/button 26.25, copyright 11, and no overflow at 360, 901 or 1280; at 12 px h2 is 16.5 and
  body 11.25.
- `npm run build` passed after the change (267.31 kB; the usual `html5-*.png` note). No console errors in any
  run.
- Not verified: a real screen reader (the live region is only checked in the DOM), the built exe/Electron (not
  rebuilt on purpose), and the appearance on a screenshot. The 45-combination run used the dev build; the empty
  welcome state was checked against `vite preview` of the product build.

### Sidebar follows the text size (1.2, 2026-12-10) (Chrome 158 headless, dev build)

- The menu used to stay at 14 px while the dashboard followed the setting, so at 20 and 28 px the two columns
  drifted apart. `.nav-item` now uses `calc(14px * var(--ui-scale))` and `.text-size-label`
  `calc(12px * var(--ui-scale))`. The sidebar title uses `clamp(24px, calc(24px * var(--ui-scale)), 30px)`.
  Everything else keeps its size: the sidebar width (220 px, 260 px drawer), the stats bar, `.main`, and the
  A−/A/A+ boxes (36×36 px with their 14/16 px letters).
- The title is capped because the fixed 220 px sidebar fits “📺 YouTube” at 30 px but wrapped it onto two
  lines at 36 px (measured before the cap, at 24 px text size). `.nav-item` also gets `overflow-wrap:
  anywhere`, so a long label cannot spill out of the menu.
- 25 combinations (360/500/900/1280/1920 px × 12/16/20/24/28 px, 800 px window height): 0 document
  horizontal overflow, 0 labels wider than their button, the title on one line, and the last item (“❓ Usage”)
  reachable after scrolling the sidebar. The padding stays 10 px, so the menu grows taller and scrolls
  (`overflow-y: auto`, defect 20): at 900 px and wider the sidebar is 816 px at 16 px and 1 143 px at 28 px
  against a 714 px viewport.
- Labels wrap instead of shrinking. At 900 px and wider: at 20 px “📋 Manage Categories”; at 24 px also
  “📋 New Category”; at 28 px also “➕ Add Channel”, “🎨 Accent Color” and “👁 Vision OFF”. In the 260 px
  drawer (360/500 px) only “📋 Manage Categories” wraps at 24 px, and it plus “📋 New Category” at 28 px.
- `npm run build` passed (282.71 kB, the usual `html5-*.png` note). No console errors.
- Not verified: the result with the eyes (wrapping and row heights are measured, not visually judged), and a
  real screen reader.

### 0.1.2 announcement and sidebar review, 2026-12-10

- The release was announced in Discussions → Announcements:
  [discussions/5](https://github.com/peterwassmuth/youtube-dashboard-vision/discussions/5), "YouTube Dashboard
  Vision 0.1.2 — the sidebar menu follows your text size". Posted with the GraphQL `createDiscussion` mutation
  after looking up the Announcements category id. Read back through the API: right category, correct title,
  3 058 characters of body text, and the page answered `HTTP 200`.
- The repository has no GitHub milestone objects (`/milestones?state=all` returned `[]`), so there was no
  milestone to close on GitHub. The v0.1.2 milestone is closed in `docs/repo.md` instead.
- The menu was reviewed with the eyes for the first time: screenshots of the dev build at 12/16/20/24/28 px in
  1280×800 and 1024×700, plus the 380×780 mobile drawer at 28 px.
- What the screenshots show: the title stays on one line at every size, and the labels the earlier run predicted
  do wrap (`➕ Add Channel`, `📋 New Category`, `📋 Manage Categories`, `🎨 Accent Color` at 28 px). The content
  column stays aligned and nothing spills out of the menu width.
- Finding worth acting on: at the default 16 px in a 1280×800 window the menu content is 816 px against 714 px
  of visible sidebar, so the **A− / A / A+ row is cut in half at the bottom edge and "❓ Usage" is entirely
  below it**. The menu scrolls (defect 20), so both are reachable, but nothing signals that more follows, and
  the half-visible buttons look like a rendering fault. This is not new in 0.1.2 — the text-size section was
  added to a menu that already filled the sidebar — and it is left unfixed pending a decision for 0.1.3.0.
- Re-measured with the real scrollbar present (headless Chrome without `--hide-scrollbars`), because hiding it
  gives every item 190 px instead of 175 px: 16 px → 816 px content, 20 px → 913, 24 px → 996, 28 px → 1 143;
  the sidebar is 220×714. At 28 px four labels take two lines and `👁 Vision OFF` does as well (84 px tall).
  The earlier 25-combination run reported the same 816/1 143 px, so the numbers agree.
- Not verified: the announcement as rendered in a browser (only the API body and `HTTP 200`), and window heights
  other than 800/700 px where the bottom controls are in view.

### 0.1.2 release, 2026-12-10 (portable exe)

- Version raised to 0.1.2 in `package.json` and the root of `package-lock.json` (both the top-level `version`
  and `packages[""].version`); nothing else in either file changed.
- `npm run electron:build` exit 0 → `release/YouTube Dashboard Vision-portable.exe`, 93 691 917 bytes, sha256
  `8061404c387efcdbd277b715b3378eec78e7f1e5c21c347008abcd5495e8ba2d`. The build log has no "default Electron
  icon is used", no errors and only the usual `html5-*.png` note.
- Exe metadata (`VersionInfo`): FileVersion and ProductVersion `0.1.2`, ProductName "YouTube Dashboard Vision".
- `app.asar` (8 061 845 bytes): 0 matches for `Britec09` and `LearnLinuxTV`, 1 for the welcome text, 2 for
  `ui-scale` and 1 for `youtube-dashboard-vision-test` — the packaged app is the empty release build with the
  sidebar rules and the profile split.
- Started with an isolated profile (`--user-data-dir` in `%TEMP%`) and read through CDP: title "YouTube Dashboard
  Vision", `h1` "YouTube Dashboard Vision", 0 channel cards, 0 category sections and exactly the 11 `yt-*` keys.
  `.nav-item` / the sidebar title measured 14 / 24 px at the default 16 px and 24.5 / 30 px after `yt-font-size`
  28 (scale 1.75), each read after a real reload, with 0 px horizontal overflow at 28 px.
- Started a second time with a fresh isolated profile: the page contains "Welcome to YouTube Dashboard Vision",
  the "Create your first category" button and the `MIT License` copyright line.
- Tagged `v0.1.2` (annotated tag object `726c565…`, peeling to the version-bump commit `cb92f26`); the tag and
  `main` were pushed together. Release id 476360552.
- Release assets: the exe (93 691 917 bytes, asset id 859386027) and `SHA256SUMS.txt` (104 bytes, asset id
  859386450). Downloaded both anonymously from `releases/download/v0.1.2/` into an empty folder: `HTTP 200`,
  93 691 917 and 104 bytes, and `sha256sum -c SHA256SUMS.txt` gave `OK`. The release page answered `HTTP 200` as
  a signed-out visitor and shows the title "v0.1.2 — the sidebar menu follows your text size" and
  `SHA256SUMS.txt`; `/releases/latest` returns `v0.1.2`.
- Not verified in this run: console errors (no listener was installed, so a clean console is not claimed for this
  build), the appearance with the eyes, and how the release page and README render in a browser (only the served
  HTML was string-matched).

### 0.1.2 preview exe, 2026-12-10 08:29 (portable exe)

- `npm run electron:build` exit 0 → `release/YouTube Dashboard Vision-portable.exe`, 93 690 360 bytes, sha256
  `78a4bad29204030181d9a87d088fb4999e1a130fb239123671b31ef6ea52c0ad`. The build log has no "default Electron
  icon is used", no errors and only the usual `html5-*.png` note.
- That build replaced the v0.1.1 exe in `release/`. The released binary itself is still on disk: it is kept as
  `release/YouTube-Dashboard-Vision-portable.exe` (93 689 632 bytes, sha256 `435fd652…`, the name
  `SHA256SUMS.txt` refers to) and was not touched. The preview build was also copied to
  `release/YouTube-Dashboard-Vision-portable-0.1.2-preview.exe` (same bytes and hash) so the trial build has a
  name that cannot be confused with the release.
- `app.asar` (8 061 845 bytes): 1 match for `calc(14px * var(--ui-scale))` and 2 for `ui-scale`, 0 matches for
  `Britec09` and `LearnLinuxTV`, 1 for the welcome text — the packaged app is the empty release build with the
  sidebar rule.
- Started with an isolated profile (`--user-data-dir` in `%TEMP%`) and read through CDP (window 1264×761 CSS
  px): the welcome screen, 0 channel cards and the title "YouTube Dashboard Vision". `.nav-item` / the text-size
  label / the sidebar title measured 14 / 12 / 24 px at the default 16 px, 24.5 / 21 / 30 px after
  `yt-font-size` 28 (scale 1.75) and 10.5 / 9 / 24 px after 12 (scale 0.75), each read after a real reload.
- Not verified: the appearance with the eyes, the wrapped labels and the menu's own scrolling in the exe (those
  are measured in the dev build only), and a release build — `package.json` is still at 0.1.1.

### Menu start vs the "Recently watched" bar, 2026-12-10 (measured, nothing changed)

- Reported: the Home button looked slightly higher than the "Recently watched" bar. Measured top edge in the
  dev build at 1024/1280/1440/1920 px (800 px tall, dark theme): at 16 px text Home is at 162 and the bar at
  161 (Home 1 px lower); at 20 px 170 vs 166 (4 px lower); at 24 px 170 vs 176 (6 px higher); at 28 px 170 vs
  186 on 1440/1920 (16 px higher) and 236 on 1024/1280 (66 px higher).
- Cause: the sidebar is fixed at 86 px and `.sidebar h2` stops growing at 30 px, while the page heading keeps
  scaling (56 px at 28 px text) and makes the header taller; the bar's own text grows linearly with the
  setting. From about 1300 px and below at 28 px the search field and theme button wrap to a second header row
  (header 65 → 115 px), which moves the whole content column down while the menu stays put.
- The difference is therefore not a constant but 0–66 px depending on text size and window width, so no single
  margin can keep the two columns level. Pushing Home down to follow the bar at 28 px would leave an ~85 px
  gap under "📺 YouTube" and would still be wrong wherever the header wraps.
- Decision 2026-12-10: keep the current 19.5 px first-item margin, which is level at 100 %. If the drift at
  large sizes becomes a problem, the options are to let the menu follow the bar's measured position
  (ResizeObserver writing a CSS variable) or to drop the alignment and let Home sit directly under the menu
  title.
- Not verified: the appearance with the eyes; only edges and box heights were read.

Browser (Chrome 158 headless against the dev server, empty profile):

- Startup: 10 categories and 42 channels render, no JS errors in the console.
- Defaults from empty storage: `yt-theme` = `dark`, `<body>` without the `light` class, 11 `yt-*` keys created,
  `yt-legacy-migrated` = `true`.
- Switching theme back and forth (`dark` ↔ `light`) updates `body.light` and survives a reload.
- Marking a favorite writes to `yt-favs` and survives a reload.

Electron (`electron:dev`, isolated profile):

- add channel, native drag and drop, notes, search, Recent, favorite filter, new category, accent color, removing
  a custom channel, Reset All.
- Import: a modified backup took effect; malformed JSON gave `Invalid backup file` without changing any data.
- Export: three paths (Electron default, Electron with a CDP-controlled folder, Chrome against `dist`) produced
  content identical to `localStorage`.
- Single-instance: a second launch exited with code 0, the first window kept focus, data survived a restart.

Built portable exe with test data (2026-11-29, 93 154 999 bytes, sha256 `01dcfc99…`). That version no longer
exists on disk — it was overwritten when the empty release was built. Recreate it with
`npm run electron:build:test`.

- Starts; 42 channels and 10 categories; no broken images.
- "Ask Your Computer Guy": avatar 160×160 → rendered 100×100, round.
- The new avatar URL and `requestSingleInstanceLock` are present in `app.asar`; the old URL gives 0 matches.
- Second launch: exited with code 0, no new window, unchanged process count. The portable variant unpacks itself
  first, so the second launch can take ~20 s before it exits.

Empty release (the welcome state), verified 2026-11-29 in Chrome against `vite preview` of the product build:

- `dist/index.html` contains 0 channel ids, 0 category names and the welcome text.
- Startup: 0 categories, 0 channels, `#recent` shows "None", 11 `yt-*` keys created, no JS errors.
- "Create your first category" opens `#catName`; after the category is created, `🎮 Gaming` appears with
  "No channels yet — use ➕ Add Channel to add one!" and the welcome screen disappears.
- The category appeared in Add Channel (then a dropdown; since 2026-11-29 a text field with suggestions, see fixed
  defect 15).
- `npm run electron:build:test` (exit 0) wrote a test exe with the test data intact (42 channels) to the test
  release folder used at the time; the product release folder was left untouched.
Empty release as an exe, verified 2026-11-29 by starting it:

- `npm run electron:build` (exit 0) → the portable exe in the product release folder, rebuilt
  2026-11-29 02:10 with the rename fix: 93 150 231 bytes, sha256 `0624f14d…`. `app.asar` contains 0 channel ids,
  0 category names and the welcome text.
- Started with an isolated profile (`--user-data-dir` in `%TEMP%`): welcome screen, 0 categories, 0 channels.
- "Create your first category" → the category `Music` was created in the exe and showed "No channels yet …".
- Second launch: exited with code 0, still 1 window, no second debug port.
- After the rename fix: in the rebuilt exe `Music` → `Melody` → `🎮 Spel` worked correctly.

Menu walkthrough in the empty exe (2026-11-29, isolated profile, 33 checks):

- New category, Add Channel (invalid URL → error text; automatic fetching falls back to manual mode without a
  network), category selection, two categories with channels, search on channel and category names and with no
  match.
- Favorite (star, counter, favorites view), Recent (channel clicks registered, Recent view), notes (create, edit,
  delete).
- Theme back and forth, accent color (15 swatches, `--accent` set), Vision Mode (class, `--accent` #0099ff on
  `body`, 2 px edge on channel cards), Usage modal, Manage Categories (list, rename, empty name rejected, delete).
- Export (file created, content identical to `localStorage`) and Import (valid file changes theme/accent/category/
  channel/notes; broken file gives `Invalid backup file` without changes), removing a channel, data surviving a
  reload, Reset All → welcome screen with everything reset.
- The only bug in the walkthrough was the rename above; everything else passed.

Accessibility (the vision), verified 2026-11-29 — 29/29 in the browser (Chrome 158 headless against the dev
server, clean `localStorage`), 12/12 in the built exe (isolated profile, one channel imported through Import):

- The star is a `<button>` with `aria-pressed`, `aria-label` and `title`; Enter and Space toggle the favorite and
  `yt-favs` is written. Appearance unchanged (transparent background, no border, 18 px, 8/8).
- The Vision button: `aria-pressed` false → true → false, with `body.vision-mode` and `--accent` #0099ff following.
- All channel images have `alt=""` (42/42 and 1/1 respectively).
- `prefers-reduced-motion: reduce` → animation/transition 1e-05 s, no elements hidden.
- The contrast hint: light theme + Yellow (1.4:1) shows the `role="status"` line and `--accent` becomes `#ffcc00`
  (that is, not blocked); Blue gives no line; with Vision Mode on, the line says blue is used instead.
- No JS errors in the console during the run.
- The artifact at the time: `YouTube Dashboard Vision-portable-2026-12-02.exe`, rebuilt 2026-12-02 13:24
  (deleted with `release/archive/` on 2026-12-05; the current exe is the 2026-12-04 11:11 build)
  with the document title `YouTube Dashboard Vision` in `index.html`, so the title bar shows the product name
  (measured via `MainWindowTitle` in the Windows process list: "YouTube Dashboard Vision"; before the change
  "YouTube Dashboard", because Electron replaces the window's `title` with the page's `<title>` once the document
  has loaded) on top of the window clamping to the work area (defect 26), the search placeholder "Search
  categories..." and the export format's `version: 1`; 93 166 386 bytes, sha256 `e6631934…`. Window dimensions,
  search text and export/import were measured in the 13:08 build and the code is unchanged since. **That exe did
  not contain the three commits from 2026-12-03** (`23d1aba`, `727183d`, `db07739`: the duplicate-title check for
  new categories and the corrected usage texts), because a release is only rebuilt when one is requested.
- Earlier artifact (2026-12-02 13:08): same content apart from the document title; 93 166 916 bytes, sha256
  `f031c56d…`. Measured in that exe via CDP with an isolated profile (`--user-data-dir` in `%TEMP%`,
  `--force-device-scale-factor=3`): the window opened at **1147×464 DIP**, exactly the work area
  (`screen.availWidth/Height` 1147×464) instead of 1147×600 before the fix; `#search` had the placeholder
  "Search categories..."; welcome screen and 0 channel cards at startup; 11 `yt-*` keys; `app.asar`
  (8 021 041 bytes, 13:06) had 0 matches for `Britec09` and contained the welcome text; the title bar showed
  "YouTube Dashboard".
- Export and import in the 2026-12-02 13:08 build (same code in 13:24): Export wrote
  `youtube-dashboard-backup.json` with `version` as the first key and the value `1` (order: version, favs, recent,
  theme, accentColor, fontSize, customChannels, removedChannels, customCategories, notes, channelOrder,
  visionMode). Importing `{"version": 2, …}` gave the toast "Backup is from a newer version" and left
  `yt-customCategories` empty (0 cards). Importing a file **without** `version` gave "Dashboard imported!",
  1 category, 1 card, still there after a reload.
- Earlier artifact (2026-12-02 11:34), with the z-index fix for the mobile menu (`#statsPanel` gets `z-index: 40`
  below 600 px, so the heading and ✕ in the open menu are no longer hidden by the stats bar) on top of the grid
  fix (equal card sizes, no overflow: `minmax(0, 1fr)`, `overflow-wrap: anywhere`, `text-wrap: balance`,
  `min-height: 2lh`) and everything from 2026-11-30 (defects 23–25, the Reset menu, the avatar placeholder, the
  image error in Add Channel, `<< © >>`, the app icon); 93 166 951 bytes, sha256 `7ae5b7b0…`. The z-order was
  verified in that exe via CDP: at 500 and 380 px the menu 50 > overlay 49 > stats bar 40 with a clickable ✕, at
  1264 px the stats bar 100 and the menu `top: 86px`. Built to a temporary folder and copied, because
  `npm run electron:build` can fail on `EBUSY` (see Build pitfalls). Measured in the built exe via CDP (dpr 1,
  10 channels, 380–1264 px): all columns equally wide, **all cards 176 px tall** at 901–1264 px,
  `hasHScroll=false` and no element outside the document edge at any width; in the mobile view 164 px on all cards
  at 600/500 px and 144 px on all at 380 px (all ten cards scrolled into view and rendered). Read heights only
  after the cards have been scrolled into view — `content-visibility: auto` gives unstyled values (16 px text, a
  box 2 px too tall) for cards that have not been rendered yet.
- Isolated profile in that exe (built 2026-12-02 11:34, `--user-data-dir` in `%TEMP%`, the user's profile
  untouched), verified 2026-12-02: welcome screen (`👋 Welcome to YouTube Dashboard Vision`, the button
  `📋 Create your first category`), `h1` = "YouTube Dashboard Vision", copyright `<< © >> 2026 Peter Wassmuth: All
  rights reserved!`, stats 0/0/0/0 (Channels/Favorites/Recent/Categories), `#recent` = "Recently watched: None",
  0 `.channel` cards, 0 category sections. Exactly 11 `yt-*` keys are written: `yt-accent` `"#ff0000"`,
  `yt-channelOrder` `{}`, `yt-customCategories` `[]`, `yt-customChannels` `[]`, `yt-favs` `[]`,
  `yt-legacy-migrated` `true`, `yt-notes` `[]`, `yt-recent` `[]`, `yt-removedChannels` `[]`, `yt-theme` `"dark"`,
  `yt-vision-mode` `false` (yt-font-size and yt-zoom are created only when used). The same 11 keys and the same
  empty state after `localStorage.clear()` + reload, so no seeding. No JS errors or warnings in the console.
  "Create your first category" opens `New Category` with an empty `#catName` (the field has no `autoFocus` of
  its own; `Modal.jsx` puts the start focus on the first text field); Escape closes without creating anything
  (0 categories left). Second launch: the second instance
  exits 0, same process set, still 1 page on the debug port. `app.asar` (8 020 407 bytes, 2026-12-02 11:33)
  contains 0 matches for the test channels/categories (Britec09, WCT, ThioJoe, ExplainingComputers, LearnLinuxTV,
  Windows computers, Linux computers) and contains the welcome text.
- Earlier artifact (2026-12-02 10:11): the same fix with `min-height: 2.2em`, which left a 0.81 px height
  difference when a name wrapped; 93 166 307 bytes, sha256 `fbcacfb7…`.
- Earlier artifact (2026-11-30 23:46): defects 23–25 (the Recent cap, the Reset menu, the avatar placeholder), the
  image error in Add Channel, `<< © >>` and the app icon; 93 166 949 bytes, sha256 `982d1de1…`. Isolated profile:
  welcome screen, 0 categories, 0 channels, 11 `yt-*` keys, `app.asar` with `channel-avatar-fallback`, "Choose what
  to reset", "Image could not be loaded" and `<< © >>`.
- Earlier artifact (2026-11-29 04:13): defects 16–18 (the SW cache, the remove button's label, keyboard ordering),
  93 152 734 bytes, sha256 `de36ec6d…`.

Scaling (DPI), maximizing and heavy load, measured 2026-12-02 in the exe above via CDP with an isolated profile:

- Six document surfaces with `Emulation.setDeviceMetricsOverride` (CSS px): 1093×582 @1.25 (document height 726,
  4 columns of 184.5), 1280×720 @1.5 (720, 4 columns of 235), 911×512 @1.5 (827), 911×600 @1.5 (827), 1280×800
  @1.5 (800), 800×600 @1.5 (969, 2 columns of 242.5). No horizontal scroll and no element outside the document
  edge in any state. The stats bar measures 80 px against `padding-top: 86px`; the sidebar runs from 86 px to the
  bottom with its own scroll and the last item is reachable; the last card is reachable at max scroll; long
  channel names wrap without "…".
- A real process with `--force-device-scale-factor=1.25` (that is, not emulation): dpr 1.25, window 1280×802 DIP,
  CSS surface 1268 px → 1 DIP = 1 CSS px confirmed. At 1142 px CSS surface: 4 columns of 196.75, no horizontal
  scroll.
- Maximizing with `ShowWindow(SW_MAXIMIZE)` at scale factor 3 (work area 1147×464 DIP): the window opened at
  1147×600, that is 136 DIP below the bottom edge (see the fixed section above), but became maximized at
  1152×469 DIP, within the work area despite `minHeight: 600`. Layout at 1147×457 CSS px: 200 cards, 4 columns of
  198, sidebar 371 px, last menu item 434 ≤ 457 and last card 416.9 ≤ 457.
- 200 channels in 5 categories: all 200 cards in the DOM about 105 ms after a reload, the stats bar
  "200 Channels / 5 Categories". 1280×800 @1.5: document height 9 871, 4 columns of 231.3, max scroll 9 540
  reached, last card 760 ≤ 800. 1093×582 @1.25: document height 9 992, max scroll 9 776, last card 542 ≤ 582.
  Searching "kanal 200" answered in 10–15 ms and one extra character in about 20 ms. No "…", no overflow.
- Scope of the search (1.1, 2026-12-02): filtering happens at category level
  (`cat.channels.some(...) || cat.name.includes(q)`), so a match shows the whole category. The behavior is
  unchanged. The placeholder now says "Search categories..." instead of "Search channels...", so the text
  describes what is actually filtered. Card-level filtering is not built and not planned (decision 2026-12-02).
  Built into the exe 2026-12-02 13:08; the placeholder was read there.
- Arrow keys in the grid (measured 2026-12-02): in a 4-column grid (227.25 px per column) with focus on the first
  card's handle, `ArrowDown` moved the card **one step in DOM order** — cards 1 and 2 swapped places but stayed on
  the same row (top 310 px for both). In a grid, "down" therefore means sideways; only `ArrowUp`/`ArrowDown` exist,
  no left/right. The order was stored correctly in `yt-channelOrder`. The behavior is kept and is documented here
  (decision 2026-12-02); how it *feels* to sort that way has still not been assessed.

### Channel ids, saved order and accessibility, 2026-12-04 (Chrome 158 headless, dev build and `vite preview` of the product build)

- Channel ids: two adds in the dev build gave `custom-channel-mx8avj4k` and `custom-channel-mx8avszq` (42 →
  43 → 44 cards) and the duplicate attempt showed `"日本語チャンネル" is already on your dashboard` with the
  count unchanged and the dialog open. In the product build the same flow added `custom-channel-mx8b2zoe` as
  the fourth card, and the duplicate attempt changed neither the count nor the stored list.
- Saved order: `[Alpha, Beta, Gamma]` → `ArrowDown` → `[Beta, Alpha, Gamma]`; after renaming the category and
  reloading, the order was still `[Beta, Alpha, Gamma]` and `yt-channelOrder` held `renamed` instead of the old
  key. Deleting the category removed the key as well (`{}`). Measured in both builds.
- Accessibility: 7/7 dialogs expose the heading as their name (`Reset`, `Add YouTube Channel`, `New Category`,
  `Manage Categories`, `Notes`, `Accent Color`, `How to Use This Dashboard`); the toast container is
  `role="status"` with `aria-live="polite"`; `#search` has `aria-label="Search categories"`; exactly one of the
  15 swatches is `aria-pressed="true"` and the state moves to the clicked color. In the product build the
  Usage modal also contains the new `Text size (A− / A / A+)` section, and the README no longer says the size
  applies only to the modals.
- `npm run build` passed: `dist/index.html` 268.58 kB, the usual `html5-*.png` note. The product build started
  empty (0 categories, 0 cards) and had no console errors in any run.
- Not verified: a real screen reader (the `aria-*` attributes were checked in the DOM only), Electron/exe (the
  release artifact from 2026-12-02 does not contain 1.3), and mouse dragging.

### Release build and full workflow in the exe, 2026-12-04 (portable exe, isolated profile)

- Build: `npm run electron:build` exit 0 on 2026-12-04 07:56 → `release/YouTube Dashboard Vision-portable.exe`,
  93 689 063 bytes, sha256 `a16e431b…`. It replaced the release on F:; the approved 2026-12-02 build in
  `release/archive/` was not touched (that folder was deleted on 2026-12-05).
- `app.asar` (8 057 500 bytes): 0 matches for Britec09, ThioJoe, ExplainingComputers and LearnLinuxTV, the
  welcome text is present, 0 references to `html5.png`, and `app-icon.png` is included.
- Empty start measured via CDP in that exe: welcome screen, 0 categories, 0 cards, the 11 `yt-*` keys, search
  placeholder "Search categories...", favicon `./app-icon.png`, `--accent-btn` `#e60000`, no console errors and
  no horizontal scrollbar.
- Full workflow in the same exe, isolated profile: New Category "Testkategori" through the emoji picker (230
  options, 😆 chosen, `aria-expanded=true`); Add Channel in manual mode with a dead image URL gave "Image could
  not be loaded", Add became enabled, and the card landed in the new category with the avatar fallback; the
  favorite became `aria-pressed="true"` with the label "Remove Test Channel from favorites" and `yt-favs` =
  `["custom-test-channel-mx8mxwkh"]`; the theme went Dark → Light (`body.light`, `yt-theme="light"`); after a
  normal restart (0 processes left, same profile) the category, its channel, the favorite and the light theme
  were still there, the card measured 177 px and there were no console errors.
- Not verified in this exe: a channel click (that it really opens the external browser), mouse drag-and-drop,
  import/export, Reset All, how the icon looks, and a real screen reader. The automatic channel fetch failed in
  the test environment (proxies), so only the manual Add Channel path was exercised.

### Release with 1.2 and 1.3 built and measured, 2026-12-04 11:11 (portable exe, isolated profile)

- Build: `npm run electron:build` exit 0 → `release/YouTube Dashboard Vision-portable.exe`, 93 690 313 bytes,
  sha256 `41ccfe59…`, `app.asar` 8 061 020 bytes. Before the build the 07:56 exe was copied to
  `release/archive/YouTube Dashboard Vision-portable-2026-12-04.exe` (sha256 `a16e431b…`), so both earlier
  builds survived next to the new one until the archive was deleted on 2026-12-05.
- `app.asar` contains the new strings ("Backup file is damaged", "No backup has been exported from this app
  yet", "Last backup from this app", "Something went wrong", "Reload the dashboard",
  `youtube-dashboard-backup-`, `yt-last-export`) one hit each, and still 0 hits for Britec09, ThioJoe,
  LearnLinuxTV and "Windows computers".
- Measured via CDP in the exe (isolated profile in `%TEMP%`): empty start with the `.first-run` welcome screen
  (“👋 Welcome to YouTube Dashboard Vision” + “📋 Create your first category”), 0 cards, the 11 `yt-*` keys, no
  console errors. Usage before any export: “💾 No backup has been exported from this app yet.”, and the line
  appears exactly once.
- Export: `Page.downloadWillBegin` reported `youtube-dashboard-backup-2026-12-04.json`, and the file was
  written to the download folder for real (248 bytes) and parsed as 12 keys with `version` first and value 1.
  `yt-last-export` held `"2026-12-04T10:12:58.353Z"` (JSON-encoded, which is what `getLastExport()` parses),
  and Usage then read “💾 Last backup from this app: 4 Dec 2026, 11:12.”.
- Import in the exe: `channelOrder: {"qa": "oops"}` → “Backup file is damaged — nothing was changed” with the
  stored keys byte-identical; `{"version": 2}` → “Backup is from a newer version”, also unchanged; a valid
  file **without** `version` → “Dashboard imported!”, 1 card, category “QA Cat”, `--accent` `#0099ff` and
  `yt-font-size` 18 taken from the file.
- Error boundary in the exe: a channel with `name: null` in `yt-customChannels` produced the `role="alert"`
  screen (“Something went wrong … Nothing has been deleted …”), the “↻ Reload the dashboard” button, focus on
  the screen and 0 cards. The only console entry was the expected
  `TypeError: Cannot read properties of null (reading 'toLowerCase')`.
- Accessibility tree (`Accessibility.getFullAXTree`) in the shipped build: 19 interactive nodes on the start
  page and 26 in the Add Channel dialog, 0 of them without a name. The dialog exposes
  `aria-label="Add YouTube Channel"` and `aria-modal="true"`, and the start focus sits in
  `INPUT#addChannelUrl` (the URL field, not the A− button).
- 51 assertions over three passes; four failed on wrong test assumptions — a `.welcome` selector that does not
  exist (the class is `.first-run`), a download event listened for on the browser session instead of the page,
  a Node `fs.existsSync` against a `/tmp` path, and `Date.parse` on the raw JSON-encoded `yt-last-export`. Each
  was re-measured correctly and no app behaviour was at fault.
- Not verified: a real screen reader (still only the AX tree), how the new Usage line and the error screen look
  on screen, and a channel click opening the external browser.

### Backups, 2026-12-04 (Chrome 158 headless, `vite preview` of the product build, fresh profile, 21/21)

- Usage before any export: “💾 No backup has been exported from this app yet.”; Export text names
  `youtube-dashboard-backup-2026-12-04.json`; Import text says a refused file leaves the data as it was;
  Escape closes the dialog.
- Export: Chrome reported `suggestedFilename: youtube-dashboard-backup-2026-12-04.json` in
  `Browser.downloadWillBegin`; the blob behind it parsed as 12 keys with `version` first and value `1`
  (`version, favs, recent, theme, accentColor, fontSize, customChannels, removedChannels, customCategories,
  notes, channelOrder, visionMode`); `yt-last-export` held an ISO timestamp and the Usage line then read
  “💾 Last backup from this app: 4 Dec 2026, 10:57.”.
- Import: a valid file **without** `version` gave “Dashboard imported!”, 1 category “Min Musik” and 1 card;
  `customChannels: [{"name": null, …}]` and `channelOrder: {"min musik": "…"}` were refused with “Backup file
  is damaged — nothing was changed” while `yt-customCategories`, `yt-customChannels` and `yt-theme` stayed
  byte-identical; `version: 2` still gave “Backup is from a newer version”; malformed JSON still gave “Invalid
  backup file”; no console errors or exceptions in any run.
- Limitation: headless Chrome announced the download, received all 248 bytes and then cancelled the write to
  disk itself, so the file was verified by name and blob content rather than by opening it from the download
  folder. Writing the file for real (desktop Chrome and the exe) was not re-measured in this pass.
- Not verified in this pass: the exe, Electron's own download path, and how the date line looks visually.

Service worker (defect 16), verified 2026-11-29 in Chrome 158 headless against `vite preview` of the product build,
clean profile — 8/8:

- After the first load only the cache `yt-dashboard-v2` exists; the pre-cache contains `html5.png` and
  `manifest.json`, not `index.html`.
- Network-first: a marker was written into `dist/index.html` after the first load. After a reload the marker was in
  the document and in the cached page — so the new file was fetched, not the old cache.
- Offline (`Network.emulateNetworkConditions`): a reload gave `readyState=complete`, the welcome screen rendered
  and `h1` was "YouTube Dashboard Vision".

Keyboard and labels (defects 17–18), verified 2026-11-29 — 9/9 + 17/17 in the browser, 13/13 in the exe:

- Browser (test build, 42 channels): 42/42 remove buttons say "Remove <channel name>" with `title` kept, the button
  is invisible without hover/focus, Tab reaches it with opacity 1 and `:focus-visible`, Enter removes the channel,
  and the same holds with Vision Mode on. The handle is a `<button>` with "Reorder <name>", the down/up arrow swaps
  places, focus stays on the handle, the status line announces the move and `yt-channelOrder` survives a reload.
- Exe (13/13): empty start with no JS errors, two channels inserted through `localStorage`, the handle is a
  `<button>` with "Reorder …" and an unchanged appearance, the down/up arrow swaps places, focus stays, the order is
  written to `yt-channelOrder`, the remove button says "Remove …", no JS errors during the run.
- CDP note: `Input.dispatchKeyEvent` must send a `char` event for the browser to perform the button's default
  activation (Enter → click); with only `keydown` the event arrives but no click is created.
- Mouse dragging has not been retested with a real mouse since the handle became a button; the wrapper is still
  `draggable`, but it has not been run.

Zoom and text size, verified 2026-11-29 in the built exe:

- Zoom: one Ctrl+= gave `devicePixelRatio` 1 → 1.2 (innerWidth 1264 → 1053) and `yt-zoom` = "1"; two presses gave
  1.44 (878); Ctrl+− went back to 1.2; Ctrl+0 reset it. After a normal restart (`Browser.close`, not `taskkill`)
  the level was restored to 1 as dpr 1.2.
- Text size: A+ twice in Notes gave 20 px, was stored in `yt-font-size` = 20, applied to the Add Channel modal too
  and survived a reload; A reset it to 16. After a restart 20 px was still there.
- At that time the size applied only to modal contents, not to the dashboard's channel cards or the modal
  headings. Since 1.2 it also scales the dashboard content (see “Dashboard text size” above); modal headings
  still keep their own size.

Not verified:

- **Arrow-key ordering with multiple columns and filters.** The test ran in the first category without a filter;
  how it feels when the cards sit in a 4-column grid (only up/down, no left/right) has not been assessed.
- **Screen readers in practice.** The `aria-*` attributes are checked in the DOM (and Enter/Space work), but the
  app has not been run with NVDA or Windows Narrator. `aria-pressed` on a `<button>` is standard, but that is not
  the same as a screen reader reading it well.
- **The appearance with your own eyes.** The star and the hint line were compared as `computed style` and text
  content, not in a screenshot. Whether they look right visually has not been checked.
- **A real physical 1366×768 at 125 % or 150 %.** The scaling is measured with emulation and with
  `--force-device-scale-factor` on a 3440×1440 screen. How the app looks on a real 1366×768 panel (actual work
  area, text sharpness under scaling) has not been checked.
- **Long-term use.** The app has been run for minutes, not days. Anything that requires repeated use (growing
  `localStorage`, Recent over time, memory usage) is untested.
- **Persistence in that particular run.** The favorite was written to `yt-favs` in the exe, but no restart
  followed that change, because `Browser.close` ended the connection before the answer came back.
- `taskkill` (a hard shutdown) can lose unsaved `localStorage` because Chromium does not get time to write; use a
  normal close when persistence is being tested.

