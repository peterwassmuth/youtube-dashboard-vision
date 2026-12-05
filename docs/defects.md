# Fixed defects — YouTube Dashboard Vision

Every defect that has been found and fixed, oldest first. The numbering is stable: `AGENTS.md`, the README and
`docs/verification.md` refer to defects as "defect 26", so entries are never renumbered or removed, and a new
defect always gets the next free number at the end. Each entry says what was wrong, what changed and what was
checked; the measurements themselves are often written out in `docs/verification.md`.

Rules for agents, the current behaviour and the open defects are in [`AGENTS.md`](../AGENTS.md).

## Fixed defects

1. **Dead channel image (HTTP 403) for "Ask Your Computer Guy" — fixed 2026-11-29.**
   the `AskYourComputerGuy` entry in `src/data/channels.js` pointed to a `yt3.googleusercontent.com` URL that
   answered `403 text/html`. The URL was replaced with the channel's current avatar; no component or CSS change. Verified in the dev server and
   in the built exe: the image loads at 160×160 and renders at 100×100, round. Note that the error only shows up
   at runtime, never in the build, and that the same thing can happen again when YouTube retires an asset.
2. **The text size was local to each modal and was lost on restart — fixed 2026-11-29.**
   `src/hooks/useFontSize.js` had `useState(16)` per call: A+ in Notes did not affect Add Channel and was reset on
   restart. The value is now shared between all modals (module level + listener) and stored in `yt-font-size`.
   Verified in the browser and in the exe, including across a normal restart.
3. **Renaming cut off the first letter — fixed 2026-11-29.**
   `renameCategory` (`src/context/DashboardContext.jsx`) used `/^[^a-z]+/` to separate emoji from name. The
   pattern also matched capitals and digits, so "Music" → "Melody" became emoji `M` + name `elody` (shown as
   "M elody"), and the key was recalculated from the truncated text. Now only leading characters that are neither
   a letter nor a digit are matched: `/^[^\p{L}\p{N}]+/u`. Verified in the browser and in the rebuilt exe:
   "Melody", "🎮 Spel" and "3D Printing" are kept correctly, and the channels follow to the new key.
4. **Duplicate category names — fixed 2026-11-29.**
   `renameCategory` did not check existing names, so two categories could get the same `key`: the same channels
   appeared in both sections and Rename/Delete hit both. New categories also compared names through a
   `/^[^a-z]+/` filter, so `🎵 Music` could be created next to `Music`. There is now a `categoryKeyFromName()`
   (exported from `src/context/DashboardContext.jsx`): leading emoji/symbols are removed, the rest is lowercased.
   `renameCategory` returns `false` on a collision and `ManageCategoriesModal` shows "This category already
   exists!"; `NewCategoryModal` uses the same function. Verified in the browser (8 checks) and in the exe: renaming
   to `Gaming`/`GAMING`/`🎮 Gaming` is rejected, `🎵 Music` cannot be created next to `Music`, valid names work
   and no duplicate keys exist in `yt-customCategories`.
5. **Clicking a channel opened its own Electron window without a login — fixed 2026-11-29.**
   `electron/main.cjs` had no `setWindowOpenHandler`, so `<a target="_blank">` in
   `src/components/ChannelCard.jsx` created a new `BrowserWindow` with YouTube's consent page — without the user's
   Google login. Now http(s) URLs are passed to `shell.openExternal(url)` and the window is denied
   (`{ action: 'deny' }`), so the channel opens in the user's regular browser. Verified in the exe: after the
   click there is still only 1 page (no new app window), the app stays on `index.html` and Recent is updated.
   Whether the browser tab opens cannot be observed through CDP — that has to be checked by hand.
6. **The text size did not travel with the backup and was not reset — fixed 2026-11-29.**
   `yt-font-size` was stored locally but missing from Export, was not read by Import and was not touched by
   Reset All, unlike theme/accent/Vision. Now `fontSize` is exported, imported if it is a number (clamped 12–28,
   other types ignored, old files without the field leave the size untouched) and Reset All sets 16.
   `src/hooks/useFontSize.js` exports `getFontSize`/`setFontSize`/`DEFAULT_FONT_SIZE` for this. Verified: 6/6 in
   the browser and 3/3 in the exe (export 20 → import 22 → Reset 16).
7. **Drag feedback was never visible — fixed 2026-11-29.**
   `CategorySection.handleDragStart` set `.dragging` on `e.currentTarget`, which is the draggable wrapper `<div>`,
   while the CSS (`src/styles/components.css:113`) targets `.channel.dragging`. The class is now set on the card
   (`e.currentTarget.querySelector('.channel')`) and removed there in `handleDragEnd`. `.drag-over` was not
   touched — that class hangs on the wrapper and already worked. Verified with synthetic drag events in the
   browser and in the exe: `.channel.dragging` exists, opacity 0.4 and scale 0.95 while dragging, and everything
   is cleaned up on `dragend`.
8. **The zoom step was too small and the comment said the wrong thing — fixed 2026-11-29.**
   `electron/main.cjs` had `ZOOM_STEP = 0.5` with the comment "~25% per step". Chromium calculates `1.2^level`,
   so one step was only +9.5 % (dpr 1 → 1.0954). The step is now `1` = +20 % per press, and the comment explains
   the formula. Verified in the exe: dpr 1 → 1.2 → 1.44, Ctrl+− back to 1.2, Ctrl+0 to 1.
9. **"Follow system" could not be selected — fixed 2026-11-29.**
   `useTheme` supported `theme: 'system'`, but `toggleTheme` only switched `dark`/`light`. The header button now
   cycles `dark → light → system → dark` with the icons 🌙 / ☀️ / 🖥️ and a tooltip showing the state and the next
   choice (`themeName`/`nextThemeName` in `useTheme`, used in `src/App.jsx`). A real bug also lay behind it: the
   effect that sets `body.light` did not have `systemPrefersLight` in its dependency list, so when the OS theme
   changed while the app was open, the icon updated but the colors did not. The value is now part of the
   dependencies. Verified: 8/8 in the browser (cycle, system change in both directions, persistence) and in the
   exe (cycle + system mode follows Windows). Note: the service worker cached an older build during that test —
   see defect 16.

10. **The favorite star could not be reached with the keyboard — fixed 2026-11-29.**
    `src/components/ChannelCard.jsx` rendered the star as a `<div onClick>`: Tab never got there, a screen reader
    got no information and the favorite state could not be read. It is now a `<button type="button">` with
    `aria-pressed={isFav}`, an `aria-label` that switches between "Add <name> to favorites" and "Remove <name>
    from favorites", plus `title`. `src/styles/components.css` zeroes the button's default chrome
    (`background: none; border: none; padding: 0`), so the appearance is unchanged (transparent, no border, 18 px,
    position 8/8). Verified in the browser and in the exe: Enter and Space toggle, `yt-favs` is updated and
    `aria-pressed`/`aria-label` follow.
11. **The Vision button did not announce its state — fixed 2026-11-29.**
    `src/components/Sidebar.jsx` showed "👁 Vision ON/OFF" in the text but had no `aria-pressed`, so a screen
    reader could not determine the state. Now `aria-pressed={ctx.visionMode}`. Verified in the browser and in the
    exe: false → true → false together with `body.vision-mode` and `--accent: #0099ff`.
12. **Every channel image had the same alt text — fixed 2026-11-29.**
    `alt="YouTube profile"` was repeated for every channel while the name is already shown as text in the card.
    Now `alt=""` (decorative image) in `ChannelCard.jsx`. Verified: 42/42 images in the browser and 1/1 in the exe.
13. **`prefers-reduced-motion` was ignored — fixed 2026-11-29.**
    No rule existed in `src/styles`. There is now one at the end of `src/styles/animations.css`: a media query
    that sets `animation-duration`/`transition-duration` to 0.01 ms and `animation-iteration-count: 1`. Nothing is
    hidden. Verified with `Emulation.setEmulatedMedia`: `.main` 0.5 s → 1e-05 s, `.channel` 0.2 s → 1e-05 s, and
    the number of channel cards unchanged (42 in the browser, 1 in the exe).
14. **A custom accent color could produce unreadable contrast with no feedback — fixed 2026-11-29 (advisory).**
    `src/components/ColorPickerModal.jsx` now calculates WCAG contrast (relative luminance) between `accentColor`
    and `--bg` (dark `#0f0f0f`, light `#f2f2f2` — the same values as `src/styles/variables.css`). Below 3:1
    (WCAG 1.4.11) a `role="status"` line is shown: "Low contrast … Your color is still applied". **The choice is
    always applied** — nothing is blocked, because the color choice exists precisely so that a color-blind person
    can pick a color they can see (see "The vision"). With Vision Mode on, the line instead says that the mode
    uses its blue accent. CSS: `.accent-hint` in `src/styles/modals.css`. Verified: light theme + Yellow gave
    1.4:1 and the hint, Blue gave no hint, `--accent` became `#ffcc00` despite the hint, and the Vision Mode line
    appeared when the mode was on.

15. **The category field in Add Channel could not be typed in — fixed 2026-11-29.**
    `src/components/AddChannelModal.jsx` used a `<select>` for Category. In the empty release `allCategories` is
    empty (`DEFAULT_CATEGORIES = []` when `SHIP_BLANK`), so the list only contained "— Select category —": there
    was nothing to choose, nothing could be typed and **Add** was disabled without explanation. Adding a channel
    required closing the dialog first and creating the category through 📋 New Category. The field is now a text
    field with `<datalist>` suggestions: an existing name is reused (compared through `categoryKeyFromName`, so
    "🎵 Music" and "music" count as the same) and a new name creates the category when the channel is added.
    **Add** lights up as soon as a preview exists; an empty category field produces a clear line instead of a
    silent no-op. The helper text `#addChannelCatHint` explains the behavior and is linked with
    `aria-describedby`; `.field-hint` lives in `src/styles/modals.css`.
    Verified 2026-11-29: 12/12 in Chrome 158 headless against `vite preview` of the product build (empty
    categories, preview through the manual mode) — the field is an `INPUT`, accepts text, an empty field produces
    the message, "🎵 Min Musik" created the category (key `min musik`, emoji kept) with the channel inside it, and
    typing an existing name again reused the category (1 category, 2 channels). In addition 5/5 in the built exe
    (the field is an `INPUT`, accepts text, the helper text is present).

16. **The web version could show an old build — fixed 2026-11-29.**
    `public/sw.js` was cache-first with a fixed cache name `yt-dashboard-v1` and pre-cached `./` + `./index.html`,
    so `npm run preview`/the web version could serve the build that was cached first. Now: `CACHE_NAME =
    'yt-dashboard-v3'` (raised from `v2` on 2026-12-04 when the icons changed; activate deletes every other
    cache, the code is unchanged), `index.html` is no longer pre-cached — only `app-icon.png` (the YDV icon;
    `html5.png` before 2026-12-04) and `manifest.json` — and navigation (`request.mode === 'navigate'`) is
    network-first: the response is stored as `./index.html` and used only when the network does not answer. Other
    GETs keep cache-first with runtime caching. No build injection is needed; the cache name is bumped when the
    strategy or the precached files change. The exe is unaffected (`file://` registers no service worker).
    Verified 8/8 on 2026-11-29 in Chrome 158 headless against `vite preview` of the product build: only
    `yt-dashboard-v2` existed, no `index.html` in the pre-cache, a marker written into `dist/index.html` after the
    first load showed up immediately on reload and ended up in the cache, and with the network disabled the page
    rendered from the cache. That an old `yt-dashboard-v1` is cleaned up was not tested separately (the profile
    was clean). The 2026-12-04 icon change was verified only by inspecting the built `dist/sw.js`
    (`yt-dashboard-v3`, `./app-icon.png`) and a successful build, not by running the service worker again.
17. **"Remove channel" was announced as just "×" — fixed 2026-11-29.**
    `src/components/ChannelCard.jsx` had `title` but no `aria-label` on the button. Now
    `aria-label={`Remove ${channel.name}`}` with `title` kept. The button was also `opacity: 0` until the card was
    hovered, so keyboard focus landed on an invisible element; `.channel .remove-btn:focus-visible { opacity: 1 }`
    now exists in `src/styles/components.css` and `src/styles/vision-mode.css`. Verified 9/9 in the browser: 42/42
    buttons say "Remove <channel name>", invisible without hover/focus, Tab reaches the button (16 steps) with
    opacity 1 and `:focus-visible`, Enter removes the channel, and the same holds with Vision Mode on.
18. **Ordering could only be done with the mouse — fixed 2026-11-29.**
    `.drag-handle` in `ChannelCard.jsx` is now a `<button type="button">` (it was a `<div>`) with
    `aria-label="Reorder <channel name>"` and a tooltip. The up/down arrow moves the card one step through the
    same `handleDrop` that the mouse drag uses; `moveChannel` in `CategorySection.jsx` works out the neighbouring
    channel in the displayed list. Because the card moves in the DOM, focus is lost, so it is moved back to the
    same handle, and a hidden `role="status"` line (`.sr-only` in `components.css`) announces "Moved X to
    position 2 of 10" or "X is already first in <category>". The wrapper is still `draggable` and the drag code is
    untouched. Verified 17/17 in the browser (42 channels) and 13/13 in the built exe (two channels inserted
    through `localStorage`): Tab reaches the handle, the down/up arrow swaps places, focus stays, `yt-channelOrder`
    is written and survives a reload.
19. **The content became wider than the window (horizontal scrollbar) — fixed 2026-11-30.**
    `body` is a flex row (`src/styles/variables.css:25`) with `#root` as its only child; `#root` had no width, so
    it shrank to min-content. `.main` then added `margin-left: 240px` on top of `width: 100%`, and the page became
    "content + 240 px" regardless of window width. Now `#root { width: 100% }` and
    `.main { width: calc(100% - 240px) }` in `src/styles/layout.css`, plus `width: 100%` in the mobile rule for
    `.main` (`src/styles/responsive.css`). Measured before/after in headless Chrome: overflow 201 px → 0 at 1024,
    45 → 0 at 1180 (empty dashboard), 93 → 0 at 1280 and 7 → 0 at 1366 (24 channels); 0 px also at 360, 600, 900,
    1440 and 1920. The responsive steps are untouched: 1 column ≤600, 2 ≤900, 4 above that. Side effect worth
    knowing: the content now fills the whole window, so cards are wider on large screens (391 px at 1920 against
    roughly 255 px before).
20. **The sidebar hung 86 px outside the window — fixed 2026-11-30.**
    `.sidebar` had `position: fixed` without `top` together with `height: 100vh`. Because `body` has
    `padding-top: 86px`, it started 86 px down and ended 86 px below the window; under roughly 782 px of window
    height the bottom buttons ended up off screen and could not be scrolled into view (`overflow-y: visible`). Now
    `top: 86px; height: calc(100vh - 86px); overflow-y: auto`. Measured: the sidebar ends exactly at the window
    edge (86–600, 86–700, 86–900, 86–1080), and at 600/700 px height a scroll reaches the bottom and brings the
    "Usage" button fully into view. The mobile rule (`top: 0`) in `responsive.css` is untouched and still applies.
21. **Renaming a built-in category could lose channels — fixed 2026-11-30.**
    `renameCategory` (`src/context/DashboardContext.jsx`) only mapped `customCategories`, while `customChannels`
    was moved to the new key — so the rename disappeared on reload and the channels stayed in a category that
    nothing rendered. It now returns `'ok' | 'exists' | 'builtin'` and aborts before any write when the category
    is built in; `ManageCategoriesModal.jsx` shows "Built-in categories cannot be renamed.". Note that
    `SHIP_BLANK` in `src/data/channels.js` means the release build has no built-in categories at all — so the bug
    was only reachable in the test/dev build (`vite build --mode test`), and no new override system was added for
    it. Verified in a test build through CDP: renaming a [built-in] category gave the error message,
    `yt-customCategories` stayed `[]` and the category list was untouched; renaming a custom category still works
    ("🧪 My Cat" → `{"key":"better name","name":"Better Name","emoji":"🧪"}`).
22. **The legacy order was migrated but could never be used — fixed 2026-11-30.**
    `saveChannelOrder` in `dashboard.js` stored `channelOrder` under keys `grid_<index>` from
    `document.querySelectorAll('.grid')` — that is, the position among the grids that happened to render — while
    the React app looks up order per category key (`src/context/DashboardContext.jsx:135`, the dependencies on
    line 146). An index cannot be translated reliably into a category key (a filter or an empty category shifts every
    index), so the entry was removed from `LEGACY_KEYS` in `src/migrateLegacyStorage.js` with a comment explaining
    why. Old `channelOrder` data is left untouched in storage. The behavior is unchanged (the migrated order never
    matched), but the code and the documentation no longer claim that the order comes along.
23. **"Recent" was hard-capped at 5 — fixed 2026-11-30.**
    `src/hooks/useChannels.js` (`watch`) ended with `.slice(0, 5)`, which contradicted the rule that the number of
    channels is never limited. The cap is gone: the history stores every click, newest first and without
    duplicates. Because the list can now get long, the summary line (`src/App.jsx`, `#recent`) shows only the five
    newest names followed by " +N more" — the full list is visible through the 🕒 filter. The history is stored as
    channel names, so removed or renamed channels leave names behind in storage; `recentVisible` in
    `src/context/DashboardContext.jsx` filters them out when displaying and counting (`StatsPanel.jsx`) without
    changing what is stored, so a channel that is added back appears again. The helper text in
    `src/components/UsageModal.jsx` no longer claims "the last 5". No cap is needed in storage: each entry is a
    name (≈40 kB per 1 000 clicks against a 5 MB quota), and any quota-full write is caught silently in
    `useLocalStorage.js`.
24. **"Reset All" wiped everything without showing what — fixed 2026-11-30.**
    The button called `resetDashboard`, which after a single `window.confirm` reset favorites, recent, theme,
    accent, notes, order, Vision mode, text size **and** all custom categories and channels. The button now opens
    `ResetModal` (`src/components/ResetModal.jsx`) — a menu with eight checkboxes: seven settings plus the
    "Categories & channels" row, which is the only destructive one. Nothing is preselected, the primary button is
    disabled until something is ticked, "Select all settings" never ticks the content row, and the content row
    shows the number of custom categories/channels and requires a confirmation before `resetSections(keys)`
    (`src/context/DashboardContext.jsx`) runs. If the dashboard is empty the row is disabled and says "nothing to
    delete". Only `customCategories`/`customChannels` are counted — the built-in default categories only exist in
    the test/dev build and cannot be deleted anyway. The helper text in `src/components/UsageModal.jsx` describes
    the menu. Verified in the release build: zero selections → the button is off; Favorites only → only `yt-favs`
    is cleared while the channel and category remain; content + cancelled confirmation → nothing is deleted;
    content + OK → 0 cards, welcome screen, and it stays after a reload; Escape closes and clears the selections.
    In the test build the row counted correctly (1 custom category, 1 custom channel) while the 42 default
    channels remained, as expected.
25. **A channel without a working avatar gave an empty box — fixed 2026-11-30.**
    `<img src={channel.img} …>` in `src/components/ChannelCard.jsx` had no error handling: a custom channel with a
    dead image URL (the manual mode only checks that the field is not empty) or an imported channel without an
    image left an empty 100×100 box. Now `span.channel-avatar-fallback` is rendered instead, with an inline SVG
    (head + shoulders, 44×44, `fill="currentColor"`) and `aria-hidden`, because the name is already shown as text
    below. If `img` is missing entirely the fallback appears immediately without a network request; a broken URL
    switches over on `onError`. The style lives in `src/styles/components.css` (same 100×100 + 3 px accent ring,
    `margin: 0 auto`, background `color-mix(in srgb, var(--accent) 12%, var(--card))` with `var(--bg)` kept as a
    fallback — the flat page background looked like a hole in the card), the hover zoom in
    `src/styles/animations.css` and the thicker ring/blue glow in Vision mode in `src/styles/vision-mode.css`.
    `.channel img` also got `display: block; margin: 0 auto`: an inline image adds the font's descender below
    itself, which made cards with a fallback 4 px taller with the names 4 px higher.
    Verified in the release build with three custom channels (broken URL, empty `img`, valid image): 2 fallbacks
    ("B", "2") and 1 loaded image, all cards 158 px tall with the names on the same row, stable across two
    reloads. Reviewed visually in a screenshot (dark theme and light theme + Vision mode): the circle has a faint
    accent tint, the symbol is 44×44 and follows the theme's text color (white in dark, #111 in light), same outer
    box as the image.
    The Add Channel preview (`src/components/AddChannelModal.jsx`) now also shows "Image could not be loaded"
    instead of a broken image (verified in the release build: dead URL → the note, no `<img>`). Built into the exe
    2026-11-30.

26. **The start window could open taller than the screen's work area — fixed 2026-12-02** (was a 1.1 item).
    `electron/main.cjs` created the window at 1280×800 DIP with `minHeight: 600` and never read the work area. On a
    scaled display the work area is smaller in DIP: 1366×768 @150 % gives about 911×465, while the window becomes
    911×600. The bottom edge then ends up off screen, and when you scroll to the bottom the last content sits in
    the invisible part. Measured 2026-12-02 in the exe with `--force-device-scale-factor=3` (work area 1147×464
    DIP): the window opened at 1147×600. **Maximizing solved it** — measured at 1152×469 DIP, that is within the
    work area despite `minHeight: 600`, and the layout works in that state (200 cards, no horizontal scroll, the
    last card and the last menu item reachable). Fix (2026-12-02): `const { workArea } = screen.getPrimaryDisplay();`
    with `Math.min` for `width`, `height`, `minWidth` and `minHeight` — without clamping `minHeight`,
    `minHeight: 600` would push the window back past the edge. Measured after the change: 1147×464 DIP at
    `--force-device-scale-factor=3` (exactly the work area, was 1147×600 before) and 1280×800 at 100 %, as
    before. Built into the exe 2026-12-02 13:08; measured there: the window opened at 1147×464 DIP, that is
    exactly the work area.

27. **A category could get the same visible title as a built-in one — fixed 2026-12-03.**
    The duplicate-name guard (defect 4) compared `key` only, while four built-in categories have keys that differ
    from their titles: `'🛸 UFO / Disclosure'` is stored as `ufo disclosure`, `'🤖 AI & Technology'` as
    `ai technology`, `'🔧 Gadgets & More'` as `gadgets and more` and `'💻 IT & Technology'` as `it technology`.
    Typing the displayed name therefore created a second section with an identical title, and Add Channel put the
    channel in that new category instead of the built-in one. The checks now also compare
    `categoryKeyFromName(cat.name)` in `renameCategory` (`src/context/DashboardContext.jsx`), `NewCategoryModal`
    and `AddChannelModal`; the last one reuses the existing category's key instead of creating a new one.
    Verified 2026-12-03 in the dev build: "🛸 UFO / Disclosure", "IT & Technology", "Gadgets & More" and
    "💻 IT & Technology" are refused with "This category already exists!" and create nothing, a genuinely new
    name is still created, a valid rename still works, and Add Channel typed "🤖 AI & Technology" reuses the
    built-in category (one section, 10 channels = 9 built-in + 1 added). Verified in the empty product build:
    "🎵 Music" is refused as a duplicate and no second section appears. **Not verified in Electron.**
28. **Two instructions in the Usage modal were wrong — fixed 2026-12-03.**
    "Built-in categories can be renamed but not deleted" contradicted defect 21, where renaming a built-in
    category is refused, and "Ctrl + F — Focus the search field" described a handler that exists only in the
    legacy `dashboard.js`: in the React app Ctrl+F opens the browser's own find bar (measured: focus stayed on
    `BODY`, the search field stayed empty). The text now says built-in categories cannot be renamed or deleted,
    and the shortcut list documents Tab / Shift + Tab and Enter / Space instead. Verified in the dev build: the
    new strings render, the Tab line is present and the Ctrl+F line is gone.
29. **Five more Usage texts did not match the app — fixed 2026-12-03.**
    Same modal, found while auditing the remaining copy: (a) Search said "filter channels by name or category",
    but `filteredCategories` filters at category level and shows the whole category, so a match never hides
    cards; (b) Export listed favorites, notes, channels, categories, theme, accent and text size, while the file
    also carries `recent`, `channelOrder` and `visionMode` (12 fields, see the export format section); (c) the
    ✕ tip said "appears on hover" although `.remove-btn:focus-visible` also reveals it; (d) the drag tip named
    only the mouse, not the ↑/↓ path on the reorder handle (defect 18); (e) the Tab line claimed Enter or Space
    activates a reorder handle, which it does not — measured in the test exe on 2026-12-03, Enter on a handle
    moved nothing (`grant` → `grant`), only ↑/↓ do. The Search text now names category-level filtering, Export
    lists recent history, channel order and Vision mode, the tips mention keyboard focus and ↑/↓, and the Tab
    line points to ↑/↓ for reordering. Text only — no behaviour changed. Verified in the product build
    (`vite preview` of `dist`, fresh profile): 12/12 — welcome screen, modal opens, all five new strings present,
    the old Search wording gone, five tip rows, Escape closes, no console errors. Not re-measured in Electron;
    the release built before this change predates it and the test exe does not contain it.
30. **Cards in the same row had different heights — fixed 2026-12-04.**
    A grid row is already as tall as its tallest card, but `.channel` sized itself to its own content, so
    one wrapped name left the other cards in that row shorter and exposed the page background under them.
    Measured with the 42 real channels: 2 of 16 rows uneven at 901 px/16 px (max 36 px) and at
    1280 px/28 px (max 64 px). `.channel` now has `height: 100%`, which fills the draggable wrapper; the
    wrapper is the grid item and already stretches to the row. No page height is added (901/16 stayed
    4 039 px and 1280/28 stayed 4 813 px) and the wrappers keep `display: block`, so the drag path is
    untouched. Verified 2026-12-04; see the equal-height subsection below.

31. **Non-Latin channel names collided, and a duplicate was reported as added — fixed 2026-12-04.**
    `AddChannelModal` built the id as `'custom-' + name.toLowerCase().replace(/[^a-z0-9]/g, '')`, so
    `日本語チャンネル` and `한국어 채널` both became `custom-`, and only the first could be added. `addChannel`
    in `useChannels` also showed `"X" added!` before its duplicate check, so a second attempt looked
    successful but added nothing. The id is now a readable slug plus `Date.now().toString(36)` (unique even
    when the slug is empty), and a duplicate is identified by id or URL (trailing slash and case ignored);
    `addChannel` returns `false`, shows `"X" is already on your dashboard`, leaves the dialog open and does
    not create an empty category. Verified 2026-12-04: dev build 42 → 43 → 44 cards with two unique ids and
    the duplicate message at 44 cards; product build (welcome state, seeded category) added
    `日本語チャンネル` as `custom-channel-mx8b2zoe`, and the duplicate attempt kept the same 4 cards with the
    dialog open. No console errors.
32. **A saved channel order was lost when a category was renamed — fixed 2026-12-04.**
    `renameCategory` moved `customChannels` to the new key but left `yt-channelOrder[oldKey]`, so the
    arrangement fell back to insertion order after a reload; `deleteCategory` left the same key behind. The
    order entry now moves with the category and is removed when the category is deleted. Verified 2026-12-04
    in dev and in the product build: `[Beta, Alpha, Gamma]` stayed that way after a rename and reload (order
    stored under `renamed`), and deleting the category left `yt-channelOrder` as `{}`.
33. **Four accessibility gaps — fixed 2026-12-04.**
    (a) `Toast.jsx` had no live region, so screen readers missed `Invalid backup file`, `Backup is from a
    newer version` and every confirmation; the container is now `role="status"` with `aria-live="polite"`.
    (b) `Modal.jsx` rendered `role="dialog" aria-modal="true"` with no accessible name; it now takes a
    `label` prop used as `aria-label`, and all seven dialogs pass their heading. (c) `#search` had only a
    placeholder; it now has `aria-label="Search categories"`. (d) the accent swatches in
    `ColorPickerModal.jsx` did not expose which color was selected; they now have `aria-pressed={isActive}`.
    Verified 2026-12-04 in the product build: 7/7 dialogs named, toast `role=status`/`aria-live=polite`, the
    search label present, and exactly one `aria-pressed` swatch (Red → Crimson on click). The dev tab needed
    the service worker cache cleared first: `yt-dashboard-v2` served the pre-fix modules cache-first on
    localhost. The exe registers no service worker and the product build inlines all code in `index.html`, so
    that is a dev-preview effect only.
34. **A render error left a blank window — fixed 2026-12-04.**
    Nothing in the app caught an exception thrown while rendering, so one unexpected value took the whole
    window: an imported channel with `name: null` ended at `c.name.toLowerCase()` in `filteredCategories` and
    the page went empty, with the data still on disk but nothing to click. `src/components/ErrorBoundary.jsx`
    (a class component with `getDerivedStateFromError` and `componentDidCatch`) now wraps `DashboardProvider` in
    `src/main.jsx`, so a failing store and a failing render both end up there. The screen has `role="alert"`,
    the heading "Something went wrong", a line explaining that nothing has been deleted, the error message in
    `.error-detail` and a reload button; it takes focus when it appears, uses `--bg`/`--text`/`--accent` so
    theme, accent and text size carry over, and reuses `.first-run-btn` instead of a new button style. The
    details also go to the console, because the packaged app has nowhere else to read them. Verified
    2026-12-04 in the product build: a channel with `name: null` in `yt-customChannels` gave the error screen
    (`role="alert"`, the message, focus on `.error-screen`, 0 cards) and the dashboard came back when the value
    was corrected. Not verified in Electron.
35. **The start focus in every modal was the A− button — fixed 2026-12-04.**
    `Modal.jsx` focused the first focusable element, which is the text-size toolbar at the top of the modal
    markup. A screen reader therefore announced "Decrease text size" before the content the dialog was opened
    for, and the actual field took an extra Tab. `focusFirst()` now prefers the first `input`/`textarea`/`select`
    (checkbox, radio and file excluded) and keeps the old behaviour as a fallback, so dialogs without a field
    are unchanged. Verified 2026-12-04 in the product build: Add Channel, New Category and Accent Color focus
    an `INPUT`; Manage Categories and Notes behave as before (their own `autoFocus` still wins). Not verified
    with a real screen reader and not verified in Electron.
36. **Backups overwrote each other, and a damaged file was half-imported — fixed 2026-12-04.**
    Export always wrote `youtube-dashboard-backup.json`, so the newest backup replaced an older one from the
    day before, and there was no record of when a backup had last been made. Import validated only the type of
    each field (`Array.isArray`) and applied the fields one at a time, so a file with `customChannels:
    [{ "name": null }]` stored it and the dashboard then failed to render (see defect 34). Now the file name
    carries the date (`youtube-dashboard-backup-2026-12-04.json`, from `backupFileName()` in
    `src/hooks/lastExport.js`; two exports on the same day get a suffix from the browser), the export time is
    stored in `yt-last-export` by `markExported()`, and the Usage modal shows it under Export (“Last backup from
    this app: …”, or “No backup has been exported from this app yet.”). Import runs `isBackupData()` before
    anything is written: `favs`, `recent` and `removedChannels` must be arrays of strings, `customChannels`
    entries need string `id`/`name`/`category`, `customCategories` entries string `key`/`name`, notes a string
    `id`, and `channelOrder` an object whose values are string arrays. A field that is absent is still left
    untouched (older backups lack some), unknown extra fields are ignored, and the version check is unchanged.
    A file that fails is refused whole with “Backup file is damaged — nothing was changed”. `yt-last-export`
    is not part of Export/Import and Reset All leaves it alone, because it describes a file on disk rather
    than the dashboard. Verified 2026-12-04: 21/21, see “Backup routine” in `AGENTS.md`.

