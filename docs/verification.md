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

### Sidebar footer outside the scroll area (0.1.3.0, 2026-12-10) (Chrome 159 headless, `vite preview` of the product build, and the packaged trial exe)

- The finding from the visual review — A− / A / A+ cut in half and “❓ Usage” below the bottom edge at the
  default size — is fixed by splitting the menu: `.sidebar` is a flex column with `overflow: hidden`,
  `.sidebar-scroll` (the items from Home to Vision) shrinks and scrolls (`min-height: 0`, `overflow-y: auto`),
  and `.sidebar-footer` (text size + Usage) is `flex: 0 0 auto` and therefore always on screen.
- A fade above the footer (`.sidebar-footer::before`, 18 px, `pointer-events: none`) is shown only while the item
  list still has something below the visible part. `Sidebar.jsx` sets `.has-more` from
  `scrollHeight - scrollTop - clientHeight > 1`, re-checked on scroll, on a `ResizeObserver` of the list and on
  a text-size change. It is decorative; the scrollbar is still the real indicator, so the fade is not the only
  signal (Vision rule). Dark gradient `rgba(15, 15, 18, …)`, light `rgba(242, 242, 242, …)`.
- The same structure is used in the mobile drawer, so nothing extra was needed there; `.sidebar h2 + .nav-item`
  became `.sidebar-scroll > .nav-item:first-child` in `layout.css` (19.5 px) and `responsive.css` (8 px).
- Measured at 1280×800 and 1024×700, dark theme, real scrollbar (no `--hide-scrollbars`), five sizes each:

  | viewport | 12 px | 16 px | 20 px | 24 px | 28 px |
  | --- | --- | --- | --- | --- | --- |
  | 1280×800, footer (top..bottom) | 662..785 | 653..785 | 645..785 | 637..785 | 630..785 |
  | 1024×700, footer (top..bottom) | 562..685 | 553..685 | 545..685 | 537..685 | 530..685 |

  In all ten cases the footer bottom is 15 px inside the window (the sidebar padding), the A−/A/A+ group and
  Usage are fully visible, the item list still overflows (e.g. 503 px visible against 611 px at 16 px), and
  `.has-more` is `true` with `::before` opacity 1 at the top.
- After scrolling the list to its end `.has-more` is `false` and the fade opacity 0 in every case (e.g. 16 px:
  scrollTop 108 = 611 − 503). The 15 px scrollbar stays at the right edge of the list, inside the sidebar
  padding; `document.documentElement.scrollWidth` never exceeds the viewport (`hScroll` false).
- Mobile drawer 380×780 at 28 px: sidebar 260×780, footer 610..765, group 651..687, Usage 702..757, list
  537.5 px visible against 783 px, `.has-more` true, no horizontal scroll.
- Light theme at 16 px: same geometry, fade opacity 1 with the light gradient.
- `npm run build` exit 0 (`dist/index.html` 283.74 kB, no `asset not inlined` note). 0 exceptions and 0
  `console.error` calls while the empty product build was driven through all twelve measurements.
- Screenshots reviewed: 1280×800 at 16 and 28 px (list scrolled to the end, so the last item is clipped under
  the title as before — that is the scroll edge, not a layout fault), 1024×700 at 16 px, and the 380×780 drawer
  at 28 px. The footer sits below a visible separator, the A−/A/A+ row is complete, and nothing overlaps it.
- The window-resize path was driven as well (same build, CDP `Emulation.setDeviceMetricsOverride`): at 1280
  wide, 16 px, the list went from 503/611 px (`has-more` true, fade 1) at 800 px height to 1303/1303 px
  (`has-more` false, fade 0) at 1600 px and back to 503/611 and true; with the 380 px drawer open at 28 px,
  538/783 px and true at 780 px height became 1158/1158 px and false at 1400 px. So the `ResizeObserver` path
  updates the fade on a real viewport change, not only on a text-size change.
- The same change in the **packaged trial exe** (`npx electron-builder --win portable -c.directories.output=release-verify`,
  exit 0): `release-verify/YouTube Dashboard Vision-portable.exe`, 93 691 263 bytes, sha256
  `1365e28e…`; no "default Electron icon is used" in the log. `win-unpacked/resources/app.asar`
  (8 062 847 bytes) has 6 matches for `sidebar-footer`, 2 for `has-more` and 4 for `sidebar-scroll` in
  `dist/index.html`, 0 for `Britec09`/`LearnLinuxTV` and 1 for the welcome text, so the package carries the
  new menu and the empty release build. `release/` was not touched and `package.json` stays at 0.1.2.
- Started with an isolated profile (`--user-data-dir` in `.verify-tmp`, deleted afterwards). The window as it
  opened: 1264×761 CSS px, dpr 1, title "YouTube Dashboard Vision", 0 channel cards, sidebar 86..761, footer
  614..746, A−/A/A+ group 645..681, Usage 696..738, list 464 px visible against 611 px, `.has-more` true,
  fade 1, no horizontal scroll.
- Emulated 1280×800 and 1024×700 in the exe: footer 653..785 / 553..685 at 16 px and 630..785 / 530..685 at
  28 px, group and Usage fully visible in all four, `.has-more` true at the top and false with fade 0 after
  scrolling the list to its end. The 380×780 drawer at 28 px: footer 610..765, Usage 702..757, list 538/783.
- Footer buttons in the exe: two A+ clicks changed `yt-font-size` to 20 with no reload and the footer followed
  (645..785, group 679..715, Usage 730..777, `.has-more` still true); A reset it to 16; Usage opened the
  dialog labelled "How to Use This Dashboard" and Escape closed it; after scrolling to the end the last item
  (`👁 Vision OFF`, 594..637) sat inside the list box (142.5..645) and `.has-more` was false. 0 exceptions and
  0 console errors during the run. The exe was closed with `Browser.close`, not `taskkill`.
- Not verified: a real screen reader, scrolling with the mouse wheel or keyboard in Electron, resizing the real
  window (only emulated viewports), and window heights other than 800/700/780/1400/1600 px. The change has not
  been packaged into `release/` and no version was bumped.

### Sidebar at large text sizes (0.1.3.0, 2026-12-10) (Chrome 159 headless, `vite preview` of the product build with 8 seeded channels, and the packaged trial exe)

- Before the change, at 28 px text (A+ six times): menu 220 px, one-line item 52 px, the label filling 47 % of
  the button, four labels wrapped mid-phrase (Add Channel, New Category, Manage Categories, Accent Color) at
  80 px, and `👁 Vision OFF` 84 px because of the emoji font's line box. At 16 px the same numbers were 39 px
  and 36 %, with no wrapping.
- After: `--sidebar-width` is `clamp(220px, calc(220px + 58.7px * (var(--ui-scale) - 1)), 260px)` in
  `src/styles/layout.css`, read by `.sidebar`, `#statsPanel` and `.main`; item padding is
  `calc(10px * clamp(1, var(--ui-scale), 1.5))`, the vertical margin `calc(8px * clamp(1, var(--ui-scale),
  1.25))`, and `.nav-item` has `line-height: 1.35`. Measured at 1280×800, real scrollbar:

  | text size | menu width | one-line item | wrapped labels (height) | `👁 Vision OFF` |
  | --- | --- | --- | --- | --- |
  | 12 px | 220 px | 34.2 px | none | 38.2 px |
  | 16 px | 220 px | 38.9 px | none | 42.9 px |
  | 20 px | 234.7 px | 48.6 px | Manage Categories, 72.3 px | 52.6 px |
  | 24 px | 249.3 px | 58.3 px | Manage Categories, 86.7 px | 62.3 px |
  | 28 px | 260 px | 63.1 px | New Category and Manage Categories, 96.1 px | 67.1 px |

  The same heights were measured at 1024×700. `.main` starts 20 px right of the menu at every size (240 /
  254.7 / 269.3 / 280 px) and `#statsPanel` starts at the menu width, so the columns stay aligned. No horizontal
  scroll in any of the ten states; at 16 px the layout is unchanged (item 38.9 px instead of 39 px).
  `👁 Vision OFF` keeps a permanent 2 px border from `vision-mode.css`, which is the remaining 4 px.
- The width is pure CSS, so it follows a text-size change without a reload: two A+ clicks from 16 px took the
  menu 220 → 234.7 px, `.main` 240 → 254.7 px and the stats bar 220 → 234.7 px; the footer sat at 640.9..785
  with its buttons in view.
- With 8 seeded channels (2 categories, one 37-character name): 4 columns at 1280 and 1024, 2 at 800; card
  widths 235 → 221.3 px (1280), 167.3 → 157.3 px (1024), 242.5 → 222.5 px (800) from 16 to 28 px; the rightmost
  card stayed inside the window and `hScroll` was false in all six states. The narrower content column at 28 px
  means `ExplainingComputers` now splits inside the word at 1280 (it already did at 1024 and 800).
- Light theme and Vision mode at 28 px: menu 260 px, footer bottom 785 px, the A−/A/A+ group visible, no
  horizontal scroll; `.nav-vision` `aria-pressed="true"`, 2 px border, height 67.1 px, light Vision accent
  `#0055cc`.
- `npm run build` exit 0 (`dist/index.html` 284.00 kB, no `asset not inlined` note); 0 exceptions and 0
  `console.error` calls during both runs.
- Trial exe: `release-verify/win-unpacked` was locked (`EBUSY` on `app.asar`), so it was built to a temporary
  output and copied: `npx electron-builder --win portable -c.directories.output=release-verify-tmp`, exit 0,
  `release-verify/YouTube Dashboard Vision-portable.exe`, 93 690 576 bytes, sha256 `673b8f86…`, no
  “default Electron icon is used”. `app.asar` has 5 matches for `--sidebar-width`, 1 for `line-height:1.35`
  and 1 for `clamp(1, var(--ui-scale), 1.5)`, 0 for `Britec09`, and the welcome text. `release/` was not touched
  and `package.json` stays at 0.1.2.
- In the exe (isolated profile, closed with `Browser.close`): the window as it opened (1264×761) had menu 220 px,
  `.main` 240..1264, stats 220, footer 614.1..746, 0 cards, no horizontal scroll. At 1280×800: 220 px and 38.9 px
  items at 16 px; 260 px menu, `.main` 280..1265, stats 260, footer 621.9..785, list 463/987 and 4 columns of
  221.3 px cards at 28 px. 1024×700 showed the same 260 px at 28 px. The 380×780 drawer at 28 px: menu 260 px,
  footer 601.9..765, list 529/943, 1 column, no horizontal scroll. Two A+ clicks without a reload took the menu
  from 220 to 234.7 px, `.main` to 254.7 and the stats bar to 234.7; 0 exceptions and 0 console errors.
- Screenshots reviewed: the exe at 1280×800 with 16 px and 28 px text and the 380×780 drawer at 28 px. At 28 px
  the items visibly have room around their labels, the two wrapped labels keep even leading, and the footer
  stays below the fade; the content column is narrower as described.
- Not verified: a real screen reader, scrolling with the mouse wheel or keyboard in Electron, resizing the real
  window (only emulated viewports), and the change in `release/` (no release build was made).

### Official product build with the large-text sidebar, 2026-12-10 10:59 (portable exe)

- `npm run electron:build` exit 0 → `release/YouTube Dashboard Vision-portable.exe`, 93 690 578 bytes, sha256
  `0f8644876c86f54440bc4d7c4b63b0e2922eb5a2e3deee107031a2493ce231ac`. The log has no "default Electron icon is
  used", no errors and no `asset not inlined` note in this run.
- That build replaced the 0.1.2 exe in `release/`, which was the same binary as the released v0.1.2. The released
  file is still on disk as `release/v0.1.2/YouTube-Dashboard-Vision-portable.exe` (93 691 917 bytes, sha256
  `8061404c…`) next to its `SHA256SUMS.txt`. `release/YouTube-Dashboard-Vision-portable.exe` (v0.1.1, 93 689 632
  bytes) and `release/YouTube-Dashboard-Vision-portable-0.1.2-preview.exe` were not touched.
- Payload checked by unpacking the portable itself (NSIS → `$PLUGINSDIR/app-64.7z` → `resources/app.asar`,
  8 063 111 bytes) rather than by trusting `release/win-unpacked`: `dist/index.html` is 284 004 bytes and
  byte-identical to the current `dist/`, with 5 matches for `--sidebar-width`, 1 for `line-height:1.35`, 1 for
  `clamp(1, var(--ui-scale), 1.5)`, 0 for `Britec09` and 1 for the welcome text.
- Started with an isolated profile (`--user-data-dir` inside the project, closed with `Browser.close`): title
  and `h1` "YouTube Dashboard Vision", welcome screen, 0 channel cards, 0 sections, `🕒 Recently watched:
  None`, the 11 `yt-*` keys, and a 220 px sidebar at `--ui-scale` 1.
- After writing `yt-font-size` = 28 and reloading in the same exe: `--ui-scale` 1.75, sidebar 260 px, one-line
  item 63.1 px with 15 px padding, `.main` starting at 280 px, no horizontal scroll, the footer inside the
  window and the welcome screen still shown.
- `package.json` stays at 0.1.2 and the packaged app reports 0.1.2. No version bump, tag, commit or push was
  made; the build is a product build from the current tree, not a published release.
- Not verified: a real screen reader, scrolling with the mouse wheel or keyboard in Electron, and the exe on
  another machine.

### One-line labels at every text size, 2026-12-10 (Chrome 159 headless, `vite preview` of the product build)

- Before: “📋 Manage Categories” was the only two-line item from 18 px upwards. Its text needed 163.5 px against
  159.8 px available at 18 px, 181.6 against 164.7 at 20 px and 254.3 against 185 at 28 px; the row measured
  72.25 / 86.69 / 96.13 px against 48.63 / 58.34 / 63.06 px for one-line items. “📋 New Category” also overflowed
  at 28 px (195.7 against 185 px).
- After: the button reads “📋 Manage” (73.72 px of text at 16 px) with `aria-label` and `title` =
  “Manage Categories”, and `--sidebar-width` is `clamp(220px, calc(220px + 73.4px * (var(--ui-scale) - 1)),
  280px)`. Measured, 8 text sizes × 1280×800, 1024×700 and the 380×780 drawer:

  | text size | menu width | one-line item | wrapped labels |
  | --- | --- | --- | --- |
  | 12 px | 220 px | 34.17 px | none |
  | 16 px | 220 px | 38.89 px | none |
  | 18 px | 229.17 px | 43.75 px | none |
  | 20 px | 238.34 px | 48.63 px | none |
  | 22 px | 247.52 px | 53.48 px | none |
  | 24 px | 256.69 px | 58.34 px | none |
  | 26 px | 265.88 px | 60.7 px | none |
  | 28 px | 275.05 px | 63.06 px | none |

  All 12 items share one height at each size; “👁 Vision OFF” is 4 px taller from its permanent 2 px border, as
  before. The mobile drawer measured 260 px at 12–24 px (unchanged), 265.88 px at 26 px and 275.05 px at 28 px.
- `.main` starts 20 px right of the menu at every size (240 px at 16 px, 295.05 px at 28 px, was 280 px),
  `#statsPanel` starts at the menu width, the footer ends at 785/800 and 685/700 px, and `hScroll` was false in
  all 24 states. `npm run build` exit 0, `dist/index.html` 284.10 kB, 0 exceptions and 0 `console.error` calls.
- The label text was not inspected visually in the browser; the change was measured, not looked at.
- Packaged exe, built 2026-12-10 11:33: `npm run electron:build` stopped with the documented `EBUSY` on
  `release\win-unpacked\resources\app.asar` (no project process held it), so electron-builder wrote to
  `release-tmp` (exit 0) and the artifact was copied over. `release/YouTube Dashboard Vision-portable.exe`,
  93 690 949 bytes, sha256 `99bd51b0…`. `app.asar` contains `max(260px, min(var(--sidebar-width),
  calc(100vw - 40px)))`, `+ 73.4px` and “Manage Categories”; `dist/index.html` inside it is 284 104 bytes.
  Launched with an isolated profile (`--user-data-dir`, debug port 9345): with `yt-font-size` = 28 px the menu
  measured 275.05 px, `.main` started at 295.05 px, and all 13 items were 63.06 px high (33.08 px line height
  = one line + 2×15 px padding), “👁 Vision OFF” 67.06 px from its border; no horizontal scroll. In the 380 px
  drawer the items were 245.05 px wide at the same height, no horizontal scroll. The user's own profile was
  not written (last change 11:14, before the 11:33 launch); `release/win-unpacked` still holds the previous
  build, since only the portable exe was copied.
- Not verified: a real screen reader, whether “📋 Manage” alone is clear to someone who never hovers for the
  tooltip, and how the wider menu looks visually at 26–28 px.

### Shared dialog size, 2026-12-10 (Chrome 159 headless, `vite preview` of the product build)

- Before, at 1280×800 and 16 px text, every `.modal` was 500 px wide but the height followed the content:
  Manage Categories 162 px, Notes 248, New Category 349, Accent Color 385, Add Channel 423, Reset 539 and Usage
  720 (its 90vh cap, with its 1 010 px of content scrolling). At 28 px the same dialogs were 162 / 248 / 405 /
  434 / 552.5 / 539 / 720.
- After: `width: min(92vw, 640px)`, `max-width: 640px`, `min-height: min(80vh, 600px)`, unchanged
  `max-height: 90vh` and `overflow-y: auto`; `.modal` is a flex column and `.modal-buttons` is pinned with
  `margin-top: auto` + `padding-top: 20px`. Measured at 16 px and 28 px, 1280×800: all eight states were
  640×600, top 100 / bottom 700, and the button row ended 30 px above the modal edge. Usage alone grew to
  640×720 and scrolls (content 1 010 px at 16 px, 1 893 px at 28 px), as before.
- Window sizes: 800×500 → the dialogs were 400–450 px tall, top 25–50 and bottom ≤ 475, with no page scroll;
  911×512 at 28 px → 460.8 px, where Add Channel (527 px of content) and Usage scroll instead of overflowing.
  380×780 at 28 px → 361×600 (mobile `width: 95%`, padding 20 px), buttons 20 px above the edge, no
  horizontal scroll; Add Channel grew to 615 px on its content.
- Bug found by the first screenshot: `.modal-btn { flex: 1 }` was written for the button row, but as a direct
  child of the new flex column it stretched Notes' “+ New Note” to 380 px of height. `flex: 1` now applies only
  to `.modal-buttons .modal-btn`; re-measured and re-inspected in a screenshot, where the button is one line
  high again.
- Checked in screenshots (dark theme, 16 px, empty release data): Manage, Notes and Accent Color all render at
  the same size with the actions at the bottom, so the space under short content reads as part of the shared
  frame. Light theme, Vision Mode, a real screen reader and the packaged exe (not rebuilt) were not checked.

### Official build with the shared dialog size, 2026-12-10 12:12 (portable exe)

- `npm run electron:build` built the app (`vite build`, `dist/index.html` 284.17 kB) and then stopped with the
  documented `EBUSY` on `release\win-unpacked\resources\app.asar`, so electron-builder wrote to `release-tmp`
  (`npx electron-builder --win portable -c.directories.output=release-tmp`, exit 0) and the artifact was copied
  over. `release/YouTube Dashboard Vision-portable.exe`, 93 690 892 bytes, sha256
  `2219bf116db998d777073933a5c71a58a32ec5d67d56be4ee7aedc25cbc0f985`; the copy and the built file have the
  same hash. Nothing else in `release/` changed: `win-unpacked` keeps its 11:31 timestamp and the previous trial
  build, as before.
- Payload read from `app.asar` (`@electron/asar`): `dist/index.html` is 284 179 bytes and byte-identical to the
  current `dist/`, with `width:min(92vw,640px)`, `min-height:min(80vh,600px)`, `margin-top:auto` and
  `.modal-buttons .modal-btn` present, 6 matches for `sidebar-footer`, 0 for `Britec09`/`LearnLinuxTV` and 1 for
  the welcome text — the empty release build with the dialog frame.
- Started with an isolated profile (`--user-data-dir` inside the project, debug port 9346; the profile was
  deleted afterwards). The window as it opened: 1264×761 CSS px, title “YouTube Dashboard Vision”, `h1` the same,
  welcome screen, 0 channel cards, 0 sections, the 11 `yt-*` keys and `--ui-scale` 1.
- All seven dialogs measured at 16 px, then again after writing `yt-font-size` = 28 and reloading (`--ui-scale`
  1.75): New Category, Add Channel, Notes, Accent Color, Manage Categories and Reset are **640×600** at top 80.5 /
  bottom 680.5, with the button row 30 px above the edge and no horizontal scroll; Usage is 640×684.9 (its 90vh
  of this 761 px window) and scrolls (content 1 010 px at 16 px, 1 893 px at 28 px). Escape closed every dialog.
- A screenshot of Notes in the exe (dark theme, 16 px) shows the shared frame, “+ New Note” one line high and
  Close at the bottom.
- Removed afterwards: `release-tmp`, the isolated profile, the CDP script and the screenshot. `package.json`
  stays at 0.1.2; no version bump, tag, commit or push, and the owner's own profile was not touched.
- Not verified: console errors (no listener was installed, so a clean console is not claimed for this build), a
  second launch at the same time, light theme and Vision Mode in the exe, a real screen reader, and the exe on
  another machine.

### The dialog design system packaged, 2026-12-10 13:03 (portable exe)

- `npm run electron:build` built `dist/index.html` (285.15 kB) and then stopped on the documented `EBUSY` on
  `release\win-unpacked\resources\app.asar`, so electron-builder wrote to `release-tmp`
  (`npx electron-builder --win portable -c.directories.output=release-tmp`, exit 0) and the artifact was copied
  over: `release/YouTube Dashboard Vision-portable.exe`, 93 692 039 bytes, sha256
  `489c37a5dd10dfdbff24f44f64018e0cdfb43ba13ab7ae08319d20aeeecfebc0`; the built file and the copy have the same
  hash. `release-tmp` was deleted afterwards and nothing else in `release/` was touched.
- Payload: `release-tmp/win-unpacked/resources/app.asar` (8 064 266 bytes) contains `min(92vw,720px)`,
  `min(82vh,640px)`, `--dlg-pad:36px`, `calc(18px * var(--ui-scale))`, `scroll-padding-bottom` and
  `position:sticky` — the design system of defect 41, not the 640 × 600 frame of the 12:12 build. The `.exe` is a
  compressed NSIS package, so a raw string search on the exe itself proves nothing either way; the asar it was
  built from is the evidence.
- Started the copied exe with an isolated profile (`--user-data-dir` in `$TEMP`, deleted afterwards): the window
  opened with the title “YouTube Dashboard Vision”, and every process it started was terminated afterwards. The
  dialogs themselves were **not** measured in this exe.
- Not verified: dialog sizes in this exe, a real screen reader, light theme and Vision Mode in the exe.

### Unified dialog design system, 2026-12-10 (Chrome 159 headless, `vite preview` of the product build)

- The frame is now 720 × 640 at the default text size (`width: min(92vw, 720px)`,
  `min-height: min(82vh, 640px)`, `max-height: 90vh`), and the type is one `em` scale against
  `font-size: calc(18px * var(--ui-scale))` (was 13–15 px per element, inline). All seven dialogs were measured at
  16 px (empty release data, 1280×800): New Category, Add Channel, Notes (list and editor), Accent Color, Manage
  and Reset are **720×640** at top 80 / bottom 720; Usage is 720×720. Base 18 px, `h3` 26.1 px / 700, label
  17.1 px / 600, text field 51.2 px tall, hint 16.2 px, primary action 52 px (53.6 with the 1 px row border),
  `.font-btn` 52×52 with an 18.9 px glyph, dialog padding `36px 36px 0`.
- Action bar: `position: sticky; bottom: 0` with the card background, a hairline on top and `--dlg-pad` of bottom
  padding, so its box ends exactly at the frame edge and the buttons sit 36 px above it (row top 607 / bottom
  720). Reset (1 018 px of content) and Usage (5 573 px) scroll with the bar visible; at max scroll (302 px) the
  danger row's bottom is 635.3 against the bar's top 643.3, so the last row clears it. Focusing the last enabled
  Reset checkbox scrolls it to `scrollTop` 266 with its bottom at 535.3 — 112 px above the bar (this is what
  `scroll-padding-bottom` is for); tabbing through 14 controls left none hidden behind it.
- Text size: at 28 px (`--ui-scale` 1.75) the base is 31.5 px, `h3` 45.7, label 29.9 (the 0.95em step), action
  65.8, field 72.1, and the `font-btn` glyph caps at 24 px inside the same 52 px target. At 12 px the base is
  13.5 and `h3` 19.6; nothing overflows and no dialog gains a horizontal scrollbar. The Reset primary button
  wraps to two lines at 28 px (107.6 px tall) because its label does not fit in half the row — accepted, it stays
  inside the frame.
- Window sizes: 800×500 → 720×450, top 25 / bottom 475, inside the viewport at both 16 and 28 px, bar visible,
  no horizontal scroll. 380×780 (mobile rule) → 361×639.6, padding 22 px, `--dlg-pad` 22 px, heading 22.5 px,
  fields 51.2 px, two-line hint, no horizontal scroll.
- The four inner scroll areas (`.notes-list`, `.category-manage-list`, `.reset-list`, `.usage-sections`) report
  `max-height: none`; the dialog is the only scroll region. No element in any dialog measured outside the frame
  (`contentOverflow` false in every state).
- Screenshots reviewed with the eye (dark theme, empty release data, 16 px): New Category, Add Channel, Notes
  list, Notes editor, Accent Color, Manage, Reset at the top and at max scroll, and Usage — same header with its
  hairline, same 36 px side padding, same bottom action bar. Light theme and light + Vision Mode were checked for
  Notes: white card, `#ddd` secondary button, blue focus rings and blue `font-btn` borders in Vision Mode.
- `npm run build` exit 0 (`dist/index.html` 285.15 kB). Not verified: a real screen reader, the packaged exe
  (not rebuilt — this change is in the source and `dist/` only), the sticky bar with a very long note title, and
  how the dialog scrollbar looks in the exe.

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

### Release 0.1.4.0, 2026-12-10 13:24 (portable exe, isolated profile)

- Version raised to `0.1.4` in `package.json` and in both version fields at the root of `package-lock.json` (the
  milestone tag keeps the fourth digit, `v0.1.4.0`; npm accepts three parts only). `npm run build` produced
  `dist/index.html` 285.15 kB, and `npx electron-builder --win portable -c.directories.output=release-tmp`
  (exit 0 — the documented `EBUSY` workaround, `release/win-unpacked` was locked) wrote the artifact, which was
  copied over `release/YouTube Dashboard Vision-portable.exe`: **93 692 652 bytes**, sha256
  `4c1ccc5b1cf35972aa722ceb71aa4f5a71987ebddf7f22de2b35fbb57da38324`; the built file and the copy have the same
  hash. `release-tmp` was deleted afterwards.
- Exe metadata: `FileVersion` and `ProductVersion` `0.1.4`, `ProductName` "YouTube Dashboard Vision". The payload
  (`app.asar`) contains `min(92vw,720px)`, `--dlg-pad:36px`, `calc(18px * var(--ui-scale))` and
  `sidebar-footer` — the dialog design system on top of the menu footer.
- Started with an isolated profile (`--user-data-dir` in `$TEMP`, deleted afterwards): the window opened with the
  title “YouTube Dashboard Vision”; every process it started was terminated afterwards. The seven dialogs were
  **not** re-measured in this build — the measurements are the Chrome 159 runs above, and the 13:03 build of the
  same code (93 692 039 bytes) was started the same way.
- Published on 2026-12-10 as GitHub Release 476636183
  (`releases/tag/v0.1.4.0`) with `YouTube-Dashboard-Vision-portable.exe` (asset id 860283171) and
  `SHA256SUMS.txt` (asset id 860283611). Checked as a signed-out visitor: `/releases/latest` returns
  `v0.1.4.0`, both assets download with `HTTP 200`, the downloaded exe is 93 692 652 bytes, and
  `sha256sum -c SHA256SUMS.txt` reports `OK`.
- Not verified: the release page rendered in a browser, a download on another machine, a real screen reader, the
  dialog sizes inside this exe, light theme and Vision Mode in the exe, and how the sticky action bar behaves
  with a very long note title.

### The seven dialogs measured in the released exe, 2026-12-10 (portable exe 0.1.4, isolated profile)

This closes the gap the entry above leaves open: the dialogs were measured in the shipped artifact, not only in
Chrome against the product build.

- Started `release/YouTube Dashboard Vision-portable.exe` with `--remote-debugging-port=9333` and an isolated
  profile (`--user-data-dir` in `%TEMP%`, deleted afterwards). Viewport 1264 × 761 CSS px at dpr 1, empty
  dashboard (0 cards, 0 categories), title “YouTube Dashboard Vision”. Closed with `Browser.close` (no
  `taskkill`); 0 processes were left. No `Runtime.exceptionThrown` during the run.
- At 16 px all seven dialogs opened from the menu: Reset, Add Channel, New Category, Manage, Notes, Accent Color
  and Usage. Every one is **720 px wide** (`min(92vw, 720px)`) and centered (left 272, right 992). Height is 624
  px for Add Channel, New Category, Manage, Notes and Accent Color — `min(82vh, 640px)` is 624 at this window
  height, so the 640 px frame only shows on a taller window — and 684.9 px for Reset and Usage, whose content
  exceeds 640 and is capped by `max-height: 90vh`.
- Type inside the exe: base 18 px, `h3` 26.1 px, primary action 52 px tall, `.font-btn` 52 × 52 with an 18.9 px
  glyph, dialog padding `36px 36px 0`. Text field 51.2 px (48 px on Accent Color's swatch row).
- Action bar: `position: sticky` in all seven, and its bottom edge equals the frame's bottom edge exactly (Reset
  742.9 / 742.9, Notes 692.5 / 692.5, Usage 722.9 / 722.9). At maximum scroll — Reset `scrollTop` 301 of 986 px
  of content, Usage 4 857 of 5 542 px — the bar stayed at the same place and the primary button stayed inside
  the frame (bottom 706.9 and 686.9).
- One scroll region per dialog: `.reset-list`, `.notes-list`, `.category-manage-list` and `.usage-sections` all
  report `max-height: none` in the exe. No element measured outside the frame in any dialog (`outsideCount` 0),
  and `scrollWidth == clientWidth` everywhere, so no dialog has a horizontal scrollbar.
- At 28 px (`yt-font-size` 28, reload): base 31.5, `h3` 45.675, New Category's field 70.1, primary 65.8, and the
  `.font-btn` glyph capped at 24 px inside the same 52 × 52 target. Reset is 720 × 684.9, New Category
  720 × 632.4 and Add Channel 720 × 684.9 with 768 px of content (the dialog scrolls). Reset's primary button is
  103.6 px tall, i.e. two lines, and its bottom (686.9) stays inside the 722.9 frame edge. Nothing measured
  outside the frame.
- Light theme + Vision Mode, clicked in the exe at 16 px: `body` class `light vision-mode`, `yt-theme`
  `"light"`, `yt-vision-mode` `"true"`, `--accent` `#05c` (#0055cc), white dialog, and Notes still 720 × 624 with
  a 26.1 px `h3`. The primary button kept `rgb(230, 0, 0)`: `.modal-btn-primary` uses `--accent-btn`, which
  `useTheme` derives from the stored accent colour and Vision Mode does not replace (it only replaces
  `--accent`; the Vision rule adds the white border instead). That is unchanged behaviour, and the label plus
  the border still carry the meaning, so nothing was changed. Recorded because it is easy to assume the button
  turns blue.
- Not verified: how the dialog scrollbar looks by eye in the exe, a real screen reader, mouse dragging, export
  and import in this pass, and the dialogs at 380–800 px window widths inside the exe (the browser runs cover
  those widths).

### Pre-0.1.5.0 polish: dialog scrollbar, Reset actions, screen-reader layer, 2026-12-25 (trial exe, isolated profile)

The three items left open by 0.1.4.0 (defects 42–44). The approved release in `release/` was **not** rebuilt or
touched; the code built with `npm run build` (exit 0, `dist/index.html` 287.28 kB) and packaged to
`release-verify/YouTube Dashboard Vision-portable.exe` with `npx electron-builder --win portable
-c.directories.output=release-verify` (exit 0). Every run below used that trial exe, an isolated profile in
`%TEMP%` and title "YouTube Dashboard Vision" (1264 × 761 CSS px at dpr 1, empty dashboard except where noted).

**Scrollbar (defect 42).** Before, `.modal` was 720 px offset / 705 px client → 15 px scrollbar, `scrollbar-width:
auto`; the screenshot showed a white track with up/down arrow buttons on the dark card. After `scrollbar-color:
#6f6f6f transparent` on `:root` and `scrollbar-width: thin` on `html, .modal, .sidebar-scroll,
.emoji-picker-panel`: offset 720 / client 710 → **10 px**, computed `width: thin`, colour `rgb(111, 111, 111)
rgba(0, 0, 0, 0)`, no arrow buttons in the screenshot of Usage (dark theme, scrolled to a third). #6f6f6f is
3.28:1 against the dark card `#1f1f1f` and 4.49:1 against the light page `#f2f2f2`. `color-scheme` is still
`normal`, so native checkbox/colour-input rendering is unchanged.

**Reset actions (defect 43).** Before at 28 px: Cancel and Reset selected (1) were both 310.5 × 103.6 px
(Reset's 267.9 px text against 266.5 px of content width wrapped to two lines; Cancel stretched). After
`flex-wrap: wrap` on `.modal-buttons` and `flex: 1 1 auto` on `.modal-buttons .modal-btn`: Cancel 230.7 × 65.8,
Reset selected 395.3 × 65.8, **one line each** (same with 7 selected), row 638 px, frame edge 722.9 with buttons
ending at 686.9. With two custom categories and one custom channel, the danger state gives Cancel 638 × 65.8
and "Delete 2 categories and 1 channel" 638 × 65.8 on a second row; focusing the last enabled checkbox scrolls
to `scrollTop` 520 and leaves 8.0 px between the row and the two-row bar (bar 204.6 px, `scroll-padding-bottom`
215.6 px). At 16 px: Cancel 266 / Reset 360, both 52 px tall, bar 113 px, `scroll-padding-bottom` 188 px, focus
clearance 7.6 px at max scroll. At 380 × 780 and 28 px with the same custom data, before the change the danger
row was 42 px wider than its list (`reset-list` scrollWidth 348 vs 307, dialog 370 vs 351); after
`.modal .reset-item { flex-wrap: wrap }` the dialog's scrollWidth equals clientWidth (351), no element is
outside the frame, Cancel is 307 × 65.8 on one line and the delete label 307 × 141.4 on three lines, bottom 719
inside the 741 frame edge, no page horizontal scroll. All seven dialogs opened from the menu at 16 px and 28 px
(Add Channel, New Category, Manage, Notes list + editor, Accent Color, Reset, Usage): no horizontal scroll in
the dialog or page, action bar bottom equal to the frame bottom, no button label wrapped on the 1264 px window,
Reset's primary still disabled with nothing ticked, Notes' `+ New Note` still 52 px high. No `Runtime.
exceptionThrown` during the passes.

**Screen reader (defect 44), Windows UI Automation tree.** The exe was started with
`--force-renderer-accessibility` (Chromium exposes its UIA tree without a real screen reader running) and the
window was matched by process id (the profile marker) so a stray window with the same title could not be dumped.
- Before, with Usage open: the tree contained `Edit 'Search categories'`, the welcome button and all menu
  buttons next to the dialog. After: `Document > Group root >` only `StatusBar .sr-only` (text-size live
  region), `Group .modal-overlay > Window 'How to Use This Dashboard'` (`class='modal'`, focusable, focused) with
  its content, and `StatusBar .toast-container`; the background elements are gone. Reset likewise shows only
  `Window 'Reset'` (focused).
- Focus: Usage and Reset → `Window … focused=True` (the dialog frame); New Category → `Window` not focused and
  `Edit 'Category name'` (`catName`) focused; Notes editor behaves the same. Escape closed Usage and focus
  returned to `nav-item nav-usage`, with no `inert` left on the page.
- Errors and status: New Category with an empty name exposes a node `aid='catNameError'` containing the text
  "Please enter a category name.", and `catName` reports `aria-invalid="true"` and
  `aria-describedby="catNameError"`; the DOM element has `role="alert"`. The always-mounted status region
  contains no text before a change, then "Text size 18 pixels." after A+ inside a dialog, and "Text size reset
  to 16 pixels." after A; the sidebar's own region was removed.
- Names and landmarks: the menu is a `nav` named 'Dashboard menu', buttons read ' Home', ' Favorites', …,
  'Vision mode' (`Toggle=Off`), 'Manage Categories'; the heading reads ' YouTube'; the stats bar is a `section`
  named 'Dashboard statistics'. The leading spaces come from the layout whitespace after the hidden emoji.
  Popup hints in Color Picker keep their existing `role="status"`.
- Vision Mode: with the mode on and Reset focused, the dialog's computed outline is `none 3px` (no ring around
  the frame; a screenshot was viewed).
- Not verified: spoken output in Windows Narrator or NVDA (the UIA tree a screen reader consumes was inspected,
  but no speech was captured; NVDA is not installed here, and the UIA `LiveSetting` property query is
  unsupported on this Windows build), the mobile drawer's focus order, the light theme scrollbar with the eye,
  every changed control in a real keyboard-only pass (Escape restore and button focus were exercised), and
  long-running behaviour (unchanged by this work). The approved exe in `release/` still has the old code.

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

