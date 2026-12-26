# YouTube Dashboard Vision

A personal dashboard for YouTube channels: categories (with optional title colors), favorites, recently
watched, drag-and-drop ordering, themes, Vision Mode and a Social Media launcher. React + Vite in Electron,
packaged as a single portable `.exe`.

## Download

**[Latest release: v0.1.5.0](https://github.com/peterwassmuth/youtube-dashboard-vision/releases/tag/v0.1.5.0)**
— `YouTube-Dashboard-Vision-portable.exe`, Windows, no installation (93.7 MB). What changed in each version is
in the [changelog](docs/CHANGELOG.md).

Start it and build your own dashboard: it opens empty, with a welcome screen that leads you to your first
category. The app never asks for your Google account — channel links open in your regular browser, where you
are signed in.

The exe is unsigned, so Windows SmartScreen warns the first time it starts: choose **More info → Run anyway**.

To verify the download, compare its SHA-256 with `SHA256SUMS.txt` on the release page:

```bash
certutil -hashfile "YouTube-Dashboard-Vision-portable.exe" SHA256
sha256sum -c SHA256SUMS.txt      # Git Bash, with both files in the same folder
```

SHA-256 for v0.1.5.0:
`3b1f0e6e48fc6005631aa11f9481cad5e75b871a2d33f2f50826313773622a49`.

> [!IMPORTANT]
> **Some steps belong to your browser, not to this app.**
> Right-click menus and their options are provided by the browser. They can
> differ between browsers, versions and settings — "Copy image address" may
> have a different name, or not be offered at all. That is not an app error.
> How you copy an image URL depends on your browser. When adding a channel
> manually, the app simply uses the URL you provide. Try the option under its
> other name, open the image in a new tab and copy the address from there, or
> let Add Channel fetch the picture automatically. For the smoothest
> experience, use the browser in which these steps work for you — and consider
> making it your default, since channel links open there.

## The story behind it

*This is my own account, written in December 2026.*

YouTube Dashboard Vision began with a small annoyance: logging into YouTube just to check whether one of my
favorite channels had uploaded something new. The thought "what if I build it myself?" had just one problem —
I can't program. Not at all. Then AI entered the picture, and a hobby project that was never meant for anyone
but myself started turning into a real application. Six months later, in December 2026, it had a name and a
purpose: a free dashboard for anyone who watches a lot of YouTube. What I learned along the way was how to
ask better questions and not give up — that's what AI is for, isn't it?

The longer version: [`STORY.md`](./STORY.md).

## Why "Vision"?

The app is built to work for everyone — people with color blindness, people with low vision, young and old —
and it is free. There are three separate ways to adapt it, and they are deliberately independent of each
other:

- **👁 Vision Mode** (in the sidebar, on/off): switches to a blue accent that stays distinguishable with every
  type of color blindness, and signals differences with **patterns, stripes, outlines and icons** instead of
  color alone. The focus indicator becomes more prominent (dashed, 4 px).
- **🎨 Accent Color**: choose the color you see best. The choice is free — nothing stops you, because different
  eyes see differently. If the contrast is weak, a short note appears, but your choice still applies. A custom
  category can also get its own title color (Manage Categories → the round swatch); with Vision Mode on, every
  category title uses the same blue accent, and the chosen color comes back when Vision Mode is turned off.
- **A− / A / A+ in the sidebar** (and at the top of every modal) for size: the chosen size scales the
  dashboard consistently — text, spacing, cards, avatars, icons, the sidebar, the statistics bar, the Recent
  line, the welcome screen and the whole dialog frame and its contents — while accessibility targets such as
  the A−/A/A+ buttons keep a fixed minimum size. Wider windows keep cards at a comfortable width and add
  columns instead of stretching them. It is saved, travels with Export/Import and resets to 16 px with Reset.
  **Zoom (Ctrl + / − / 0)** scales the whole window; the zoom level is stored separately in `yt-zoom` and is
  not part of Export/Import.

## Requirements

- **Node.js** 20 or later (developed on 26.13.1) and npm.
- **Windows** to build the `.exe`. `npm run dev` works on every platform.

## Install

```bash
npm install
```

## Run

```bash
npm run dev            # dev server at http://localhost:3000, opens automatically
npm run electron:dev   # builds first, then opens the Electron window (up to 1280x800)
```

`electron:dev` loads `dist/index.html`, not the dev server — which is why the script always builds before
starting. To see changes live, use `npm run dev` in the browser.

The window opens at 1280×800 but never larger than the screen's work area: on a scaled display it gets smaller
(1366×768 @150 % gives roughly 911×465). The minimum size is clamped to the work area as well, otherwise it
would force the window past the edge.

Both `dev` and `electron:dev` start with **test data** (42 channels in 10 categories) so there is something to
click around in. That is a development aid only — see the next section.

## Build

```bash
npm run build                # -> dist/ (index.html with app code and CSS inlined, empty dashboard)
npm run electron:build       # -> release/…-portable.exe  (the product, empty)
npm run electron:build:test  # -> release-test/…Test-portable.exe (test data)
```

**The release build starts empty**: no categories, no channels, just a welcome screen that leads to
"create your first category". The user builds their own dashboard. The 42 test channels only come along in
`dev`, `electron:dev` and `electron:build:test`.

The output folders live inside the project — `release/` and `release-test/`, both git-ignored — and are
configured in `package.json` (`build.directories.output`). `build.electronDist` is also set there, because
unpacking the Electron zip into the project folder on F: fails with `EPERM` when the staging folder is renamed.
The build is unsigned, so Windows SmartScreen warns the first time the exe is started.

If the build stops with `EBUSY … unlink …\win-unpacked\resources\app.asar`, the file is open in another
program (this has happened with VS Code). `win-unpacked` is only an intermediate product: close the folder or
program and build again, or build to a temporary folder and copy the exe.

## Testing locally

There are **no automated tests, no lint and no typecheck**. The only machine check is that the build passes:

```bash
npm run build
```

Manual checklist after a change:

1. `npm run dev` — the page loads with no errors in the console.
2. Add a channel, mark it as a favorite, drag to reorder, switch theme.
3. Reload the page — the changes should still be there.
4. `npm run electron:dev` — the same inside the Electron window, plus zoom (Ctrl +/-, stored in `yt-zoom`).
5. For a release: start the built exe from `release/`.

**Status 2026-11-29:** items 1–5 have been run, including zoom and text size. Browser: startup, defaults,
switching theme back and forth, favorite persistence. Electron (isolated profile): add channel, drag and drop,
notes, search, Recent, favorite filter, new category, accent color, removing a custom channel, Reset All,
import/export (malformed JSON is rejected with `Invalid backup file`) and single-instance (a second launch
exits without a new window). Built exe started: 42 channels, 10 categories, no broken images.

Empty release: `npm run build` produced 0 channels, 0 categories and the welcome text; the button opened
"New Category", the category appeared in Add Channel (now a text field with suggestions — see below), and
`npm run electron:build:test` built the test version without touching the approved release.

The empty exe is written to `release/YouTube Dashboard Vision-portable.exe`, and a release build overwrites it.
The current one is the v0.1.5.0 release built on 2026-12-26 (93 701 411 bytes, sha256 `3b1f0e6e…`): consistent
scaling across the whole dashboard (cards keep a comfortable width and wider windows add columns), per-category
title colors, the Social Media dialog, the yellow SVG Add Channel plus, the larger welcome card, the statistics
bar following the text size, stricter backup validation and the 0.1.4.0 dialog design system (720 × 640 frame,
18 px base, 52 px text-size buttons, action bar pinned to the bottom) with the menu footer, on top of the sidebar
text-size scaling and the separate test-build profile; the exe released as v0.1.1 on 2026-12-05
(93 689 632 bytes, sha256 `435fd652…`) is kept beside it as `release/YouTube-Dashboard-Vision-portable.exe` (see
`docs/verification.md`). Apart from the version number that one is the 2026-12-04 11:11 build, which contains the
backup routine (dated file names, `yt-last-export`, import protection) and the error boundary with the modal
focus fix; 93 690 313 bytes, sha256 `41ccfe59…`. The build it replaced was made on 2026-12-02 13:24 with the
document title `YouTube Dashboard Vision`, so the window title bar shows the
product name (it used to show "YouTube Dashboard"), the window clamping to the screen's work area
(1147×464 DIP at 300 % scaling instead of 1147×600), the search placeholder "Search categories..." and the
export format's `version: 1`, on top of the z-index fix for the mobile menu (the stats bar dims behind the
open menu instead of covering the heading and ✕), the grid fix (equal card sizes, no overflow), the Reset
menu, the avatar placeholder, the image error in the Add Channel preview, the `<< © >>` copyright line and
the app icon; 93 166 386 bytes (sha256 `e6631934…`). The two older exes used to be kept in `release/archive/`;
that folder was deleted on 2026-12-05, because the owner had no use for them and any build can be recreated with
`npm run electron:build`.
Measured in the exe via CDP at 380–1264 px (same CSS in the new build): all columns equally wide, all cards
176 px tall on desktop (164 px at 600/500 px, 144 px at 380 px), no horizontal scrollbar, no element outside
the edge. The isolated profile was verified in that exe (2026-12-02 13:08): welcome screen, `h1` "YouTube
Dashboard Vision", 0 categories, 0 channels, exactly 11 `yt-*` keys with default values and an `app.asar`
without test data. The remaining checks (copyright, stats 0/0/0/0, second launch, `localStorage.clear()`)
were made in the 11:34 build with identical code. Earlier releases (2026-11-29) carried the category rename
fix, text size, duplicate names, channel clicks, drag feedback, the zoom step, theme selection, the category
field, the service worker and keyboard reordering.

The Category field in Add Channel can now be typed in: type an existing category name to reuse it, or a new
name and the category is created when the channel is added. It used to be a dropdown that was empty on a
fresh install, so no channel could be added without first creating a category in another dialog. Verified
12/12 in the browser (product build) and 5/5 in the exe.

Zoom: Ctrl +/−/0 changes the zoom level by +20 % per press (dpr 1 → 1.2 → 1.44). The level is stored in
`yt-zoom` and restored on the next start; Ctrl+0 resets it to 100 %. Text size: A−/A/A+ in the sidebar
(between Vision and Usage) and at the top of every modal share one saved size (`yt-font-size`). It scales
the dashboard's text — the app title, category headings, channel names, the Recent line, the sidebar menu
the welcome screen and the whole dialog frame and its contents — with fixed minimums only for accessibility
targets. Cards keep a comfortable minimum width and add columns on wider windows. Long menu labels wrap and
the menu scrolls when it no longer fits. It survives a restart, is included in Export/Import and is reset by
Reset All.

Duplicate names: renaming a category to a name that already exists is rejected with "This category already
exists!", and new categories cannot be created with the same name (not even with a different emoji prefix or
different capitalization). Verified in the browser and in the exe.

Theme: the header button cycles dark (🌙) → light (☀️) → follow system (🖥️) → dark. In system mode the app
follows Windows changes while it is open, and the choice is saved and included in Export/Import.

Channel clicks: open the channel in your regular browser (where you are signed in) instead of a separate app
window. Verified that no new app window is created; whether the browser tab actually opens has to be checked
by hand.

All menu items have been walked through in the empty exe (33 checks): new category, Add Channel, search,
favorites, Recent, notes, theme, accent color, Vision Mode, Usage, Manage Categories, export/import, removing
a channel, reload and Reset All. One bug was found and fixed: renaming a category cut off the first letter
("Melody" became "M elody"). The fix is verified in the rebuilt exe.

Accessibility (2026-11-29): the favorite star can be reached with Tab and activated with Enter/Space, and its
state is announced (`aria-pressed`); the Vision button likewise. Channel images have an empty alt text
because the name is already shown as text. If Windows is set to reduce motion, the animations are toned down.
Choosing a custom accent color with weak contrast shows a short note — but the color is still applied. The
remove button has its own label ("Remove <channel name>") and becomes visible when it receives keyboard
focus. Ordering can be changed without a mouse: tab to the ⠿ handle and press the up/down arrow, and the card
moves one step while a hidden status line announces the new position. Verified in the browser (29 + 9 + 17
checks) and in the exe (12 + 13 checks).

Not tested: use over a longer period, and reading the app with a screen reader (NVDA/Narrator) — the
attributes are checked in the code, not heard in practice.

## Reset and channels without an avatar (2026-11-30)

**Reset All no longer wipes everything at once.** The button opens a menu with eight rows: Favorites,
Recent history, Theme & accent color, Notes, Channel order, Vision mode, Text size and **Categories &
channels**. Nothing is preselected, the primary button is disabled until something is ticked, "Select all
settings" never ticks the content row, and only the content row asks for confirmation — it then shows the
number of custom categories and channels and reminds you that it cannot be undone. Escape, Cancel and
clicking outside clear the selection. If the dashboard is empty, the content row is disabled ("nothing to
delete"). Only custom categories/channels are counted, because the built-in default categories only exist in
the test/dev build.

**Channel without an avatar.** If a channel has no working image — a custom channel with a dead image URL,
or an imported channel without `img` — a circle the same size as the avatar is shown, containing a small
person symbol (head and shoulders, drawn in SVG and colored by the theme's text color) on a faint tint of the
accent color. The card keeps its size, and hover zoom plus the Vision Mode outline/glow work just as they do
for an image. The name is still shown as text below the card, so the symbol is decorative (`aria-hidden`). If
the image URL is missing entirely, the symbol appears immediately, without the browser trying to fetch
anything.

Verified in the release build (browser): the Reset menu in all combinations (0 selected, favorites only,
"Select all settings", content with the confirmation cancelled and confirmed, Escape) and the avatar with
three custom channels (broken URL, empty `img`, valid image → two letter circles + one image, all cards 158 px
tall). Reviewed in a screenshot (dark theme and light theme + Vision Mode) after the adjustments. Both are in
the exe built 2026-11-30 23:46.

## Category colors, Social Media and the new Add Channel icon (v0.1.5.0)

**Consistent scaling.** A−/A/A+ now scales the dashboard as one piece: text, padding, margins, gaps, radii,
icons, avatars, cards, the sidebar, search and theme controls, the Recent line, the statistics bar, the welcome
card and the whole dialog frame and its contents follow the same setting. Only accessibility targets keep fixed
minimum sizes (for example the 52 × 52 px A−/A/A+ buttons, 52 px dialog actions and 48 px fields), and the
viewport guards for narrow windows and high zoom remain. Cards keep a comfortable minimum width, so a wider
window adds columns instead of stretching them; a narrower window or larger text shows fewer columns. The
layout and design at the default 16 px text are unchanged.

**Per-category title color.** In Manage Categories, every custom category has a round color swatch beside
Rename. It opens the Category Color dialog with ten presets and a custom color picker; changes apply
immediately, and "Use default color" returns the title to the dashboard accent. Only the category heading is
tinted (its left border and the underline on hover) — the channel cards keep the dashboard accent. A weak
contrast shows a short advisory note, but the color is always applied. The color is stored on the category
itself, so Rename keeps it, Delete drops it, and Export/Import and Reset All carry it without a new storage
key. With 👁 Vision Mode on, every category title uses the blue accent; the chosen color is saved and returns
when Vision Mode is turned off. Built-in test categories have no swatch (they exist only in the test/dev
build and are not stored).

**Social Media.** A new sidebar button below Vision opens a dialog with 15 shortcuts: Facebook, X (Twitter),
Instagram, TikTok, YouTube, Rumble, Odysee, Vimeo, Twitch, Dailymotion, Reddit, Discord, Threads, LinkedIn and
Bluesky. Each tile is a link with an inline SVG icon and the platform name as visible text, so it never
relies on the icon alone; the page opens in your default browser outside the app, and the dashboard stays
open. The icons are shipped inside the single-file build, so they work offline and add no request, image
file or dependency. The grid thins out its columns as the text size grows (five at 16 px, two at 28 px).

**Add Channel plus icon.** The ➕ emoji is replaced by an inline yellow SVG plus in all five places (sidebar
button, welcome screen, empty category, Add Channel dialog heading and Usage section): `#ffd84d` on dark,
`#b07d00` on light for contrast, sized in `em` so it follows the A−/A/A+ setting. It is decorative
(`aria-hidden`) and always sits next to the visible "Add Channel" label.

**Welcome screen.** The card is a little larger and warmer for a clear first impression: wider (700 px), with a
26 px heading, 17 px body text and button, more padding and spacing, and a 14 px note. Everything follows
A−/A/A+ together with the card's padding, spacing, width and radius; on narrow windows the side padding shrinks
so the text keeps its room. A small note under "Create your first category"
says "This welcome message is shown only while your dashboard is empty." — accurate, because the screen also
comes back after Reset All deletes all content.

**Usage guide.** The sections now follow the sidebar top to bottom (the two header controls, Theme Toggle
and Search, sit at the end and say they are in the header), and the guide has entries for Social Media,
Text size and the category colors; Add Channel shows the new plus icon.

## Data and storage

Everything is stored in `localStorage` in the browser/Electron profile. The React app only reads keys prefixed
`yt-*`. Data from the old vanilla version (unprefixed keys) is moved once by
`src/migrateLegacyStorage.js`, which sets the `yt-legacy-migrated` flag once it has run.

The dashboard can be backed up through export/import in the UI. Export writes a file named with the date
(`youtube-dashboard-backup-2026-12-04.json`), so a new backup does not overwrite the previous one in the
download folder, and it records when the export happened in `yt-last-export`; the Usage modal shows that time
under Export. The file contains a version field (`version: 1`): older files without the field are imported as
before, while a file from a newer version is rejected with a message instead of being half-imported. Import
checks the shape of every field before it changes anything, so a damaged file is refused with "Backup file is
damaged — nothing was changed" and the current dashboard stays exactly as it was. There is still no automatic
migration of older formats — the version field is the foundation for adding one.

If rendering fails, an error screen says so instead of leaving a blank window, explains that nothing has been
deleted, and offers a reload button.

## Project structure

```
src/
  main.jsx              entry point, runs the legacy migration before render
  context/              DashboardContext — the app's only store
  components/           ChannelCard, CategorySection, modals
  hooks/                useLocalStorage, useChannels, useCategories, useTheme, useFontSize, useNotes, lastExport
  data/channels.js      default channels and built-in categories
  data/socialLinks.js   platforms, URLs and SVG paths for the Social Media dialog
  styles/               CSS split by responsibility
electron/main.cjs       Electron main process, loads dist/index.html
public/                 app-icon.png, manifest.json and sw.js, copied into dist/ as they are
build/icon.svg          source of the app icon; public/app-icon.png is rendered from it at 512x512
docs/                   defect history, verification notes and repository notes
STORY.md                how the app came to be, written by the author
vite.config.js          single-file build
```

## Known build warnings

The only expected harmless note is that `app.asar` contains `node_modules` because of
`vite-plugin-singlefile`. The old `asset not inlined: html5-*.png` warning no longer appears: since
2026-12-04 the favicon and apple-touch icon point at `public/app-icon.png`, and the unused `html5.png` was
deleted on 2026-12-05; if the note returns, something in `index.html` references an image that is not in
`public/`. There is one app icon PNG, `public/app-icon.png` (drawn from `build/icon.svg`): electron-builder
converts it into the `.exe` icon, and the same file supplies the window, favicon, PWA and apple-touch icons.

Known bugs and rules for changes are in [`AGENTS.md`](./AGENTS.md), with the defect history in
[`docs/defects.md`](./docs/defects.md) and the measurements in [`docs/verification.md`](./docs/verification.md).
The service worker (`public/sw.js`)
fetches navigation from the network first, so a new build shows up immediately in the web version; it stores
the latest page and only uses it when the network is unavailable. The cache is called `yt-dashboard-v3` and
older caches are deleted on activation. The exe is unaffected (`file://` registers no service worker). A
channel image that stopped working (HTTP 403) was fixed on 2026-11-29 by swapping the URL; the same can happen
again, since the avatars are fetched directly from YouTube.

## License

MIT, see [`LICENSE`](./LICENSE). You may use, copy, change and redistribute the app, including commercially,
as long as the copyright notice and the permission notice stay with it. It comes with no warranty.

The license covers the code in this repository. It grants no rights to YouTube's trademarks, to the channel
avatars or to anything else that is fetched from third parties at runtime.
