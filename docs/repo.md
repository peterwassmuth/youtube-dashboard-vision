# Repository notes — YouTube Dashboard Vision

How the repository and the GitHub remote are set up and versioned. Instructions for agents are in
[`AGENTS.md`](../AGENTS.md); the defect history and the measurements are in [`docs/defects.md`](defects.md) and
[`docs/verification.md`](verification.md).

## Git and GitHub (2026-12-03)

- The repository was initialized on the new root with `main` as the default branch. `.gitignore` was written before
  `git init`. Repo-local settings: `core.autocrlf=false` (the system default is `true`), and `user.name`/
  `user.email` set to the owner's own details (not repeated in this file).
- First commit `58495fb6ab21abd4be9875fb68792017d5df091f` ("Initial commit: YouTube Dashboard Vision").
- The remote contained a README placeholder (`92ee7f2`, 2 lines, 2026-11-25). After approval `main` was pushed
  with `--force-with-lease`. Verified: the remote `HEAD` = local HEAD, only `main` exists, upstream is set,
  `git status` = `## main...origin/main`, the README blob is identical locally and on the remote, and the
  placeholder is gone.
- `.gitattributes` (`* text=auto eol=lf`) was added because `core.autocrlf` only lives in `.git/config` and does
  not travel with a clone. Verified: renormalizing gave zero changes, 50 text files `w/lf`, 3 binaries untouched,
  and a clone with the system's `core.autocrlf=true` still checked out LF (0 files with CRLF, clean tree).
- Not verified: that the repository is private and that `main` is the default branch there (only the owner can see
  that on GitHub), and that a fresh clone builds (`git clone` + `npm ci` + `npm run build`).

## Dependencies and security (2026-12-03)

- `electron` was raised from `^43.0.0` to `^43.8.13` and `vite` from `^8.0.16` to `^8.4.1`: both had high
  advisories and the new versions are the nearest fixed release within the same major. `npm audit` went from 18 to
  13 vulnerabilities (6 moderate, 6 high, 1 critical).
- The remaining ones are in the build chain (electron-builder and its dependencies), not in the app.
  `electron-builder` is the only direct one (moderate), and the vulnerable range covers the latest version as well
  — so there is no fix to upgrade to. `npm audit fix --force` is not used: it breaks semver without solving them.
- Verified: installation without errors, `npm run build` exit 0, JS/CSS inlined in `dist/index.html`, correct title
  and welcome text, `vite preview` answered 200, and only `package.json`/`package-lock.json` changed.
- Not verified: that the Electron window starts with 43.8.13, and no exe has been packaged with the new versions.

## Versioning (2026-12-03, first release 2026-12-05)

- `package.json` and the root of `package-lock.json` say the same version. The series starts at 0.1.0 rather
  than 1.0.0 because the behaviour is documented but not yet protected by automated regression checks, and
  accessibility has not been verified with a real screen reader; 1.0.0 is reserved for that state.
- The tag `v0.1.0` is annotated: object `0a5e3bf92180dc81aa89f7dd8e874d11704b3f28`, peeling to
  `adc1e31e870e08a57c7b63c6ec1ff6b7e148742f` (the version-bump commit), message "v0.1.0 - infrastructure
  baseline". It marks the repository infrastructure, not a downloadable build.
- The tag `v0.1.1` is annotated and points at the commit that carries this section; its message says what the
  release contains. The version was raised from 0.1.0 in commit `5b65ac6` because the `v0.1.0` tag was already
  created and pushed 23 commits earlier, before the MIT license, the single app icon and the backup fixes. A
  released exe must match the source code it is released with, and an existing tag is never moved.
- `v0.1.1` is the first GitHub Release
  ([releases/tag/v0.1.1](https://github.com/peterwassmuth/youtube-dashboard-vision/releases/tag/v0.1.1)): it
  carries `YouTube Dashboard Vision-portable.exe`, built from the same tree with `electron-builder --win
  portable`. The notes describe the build (unsigned, starts empty, no Google login), and the measurements
  behind the verified claims are in [`docs/verification.md`](verification.md).
- The release carries a second asset, `SHA256SUMS.txt`: one line with the exe's hash and its asset name, so a
  downloaded file can be checked with `sha256sum -c SHA256SUMS.txt` (Git Bash) or
  `certutil -hashfile "…" SHA256` (cmd). The README's **Download** section points at the release, states the
  hash, shows both commands and mentions the SmartScreen step for the unsigned exe.
- The release was announced on 2026-12-05 in Discussions → Announcements:
  [discussions/2](https://github.com/peterwassmuth/youtube-dashboard-vision/discussions/2).
- Checked as a signed-out visitor on 2026-12-05: both assets downloaded from the release and
  `sha256sum -c SHA256SUMS.txt` gave `OK`, and the README, the release page and the announcement were viewed
  rendered in headless Chrome. The `⠿` glyph in the announcement was replaced with "drag handle" after that
  check, because GitHub's font did not render it.
- Not verified: that the exe runs on another machine without the SmartScreen warning, and that the portable
  exe starts from a path with non-ASCII characters (see below).
- The tag `v0.1.2` is annotated: object `726c56579a90da119187d09c1e5f9634af159471`, peeling to `cb92f26` (the
  version-bump commit that carries this section). Its message says what the milestone contains: the sidebar menu
  following the text size setting, and the split that keeps test builds out of the release's Electron profile.
- `v0.1.2` is the second GitHub Release, release id 476360552
  ([releases/tag/v0.1.2](https://github.com/peterwassmuth/youtube-dashboard-vision/releases/tag/v0.1.2)). It
  carries `YouTube-Dashboard-Vision-portable.exe`, built from that tree with `electron-builder --win portable`
  (93 691 917 bytes, sha256 `8061404c…`, asset id 859386027), and `SHA256SUMS.txt` (104 bytes, asset id
  859386450); the README's **Download** section points at it and states the hash. The local copy of the two uploads
  is `release/v0.1.2/` (git-ignored, like the rest of `release/`).
- The release notes for v0.1.2 lead with why the change matters: A−/A/A+ is there for readers with low vision,
  and it used to grow the dashboard while the menu stayed at 14 px, so the part that navigates was the part that
  stayed small. Known limits (no real screen reader run, the wrapping judged by measurement rather than by eye)
  are stated in the notes as well.
- The v0.1.2 milestone is closed on 2026-12-10. Version, annotated tag, release, both assets and the
  documentation are published, and the release was announced in Discussions → Announcements:
  [discussions/5](https://github.com/peterwassmuth/youtube-dashboard-vision/discussions/5). GitHub has no
  milestone object for 0.1.x (`/milestones?state=all` is empty), so the closure is recorded here instead of by
  closing a milestone on GitHub; nothing from 0.1.2 is open, and development moved to 0.1.3.0, whose work
  shipped in 0.1.4.0.
- The tag `v0.1.4.0` is annotated and points at the release commit that carries this section. Its message says
  what the milestone contains: every dialog rebuilt as one design system (720 × 640 frame, 18 px `em` scale,
  52 px A−/A/A+ targets, action bar pinned to the bottom) and a menu footer that keeps the text-size row and
  Usage reachable at every text size. The planning label 0.1.3.0 (the sidebar footer, the breathing room at large
  text sizes and the one-line labels) was never released on its own and is folded into this version.
- The package version is `0.1.4`, not `0.1.4.0`: npm's `version` field accepts three parts only, and the exe's
  `VersionInfo` follows it. The tag and the release title keep the fourth digit the milestones are planned with,
  which is the same convention the documents already used for “0.1.3.0”.
- `v0.1.4.0` is the third GitHub Release, release id 476636183
  ([releases/tag/v0.1.4.0](https://github.com/peterwassmuth/youtube-dashboard-vision/releases/tag/v0.1.4.0)). It
  carries `YouTube-Dashboard-Vision-portable.exe` (93 692 652 bytes, sha256 `4c1ccc5b…`, asset id 860283171) and
  `SHA256SUMS.txt` (104 bytes, asset id 860283611). The local copy of the exe is
  `release/YouTube Dashboard Vision-portable.exe`.
- The release notes for v0.1.4.0 open with why the dialogs mattered: they are where channels, notes and settings
  are entered, and at 13–15 px they were the smallest text in an app built for readers who need larger text. The
  notes list the shared frame, the one `em` scale, the larger targets, the sticky action bar, the menu footer
  and the one-line labels, and state the known limits (no real screen reader run, the scrollbar look in the exe,
  Reset's label wrapping at the largest size) instead of leaving them out.
- The v0.1.4.0 milestone is closed on 2026-12-10, and the release was published from the tagged commit with the
  two assets. GitHub has no milestone object for 0.1.x, so the closure is recorded here as for 0.1.2; nothing
  from this version is open, and development continues on 0.1.5.0.
- The v0.1.4.0 release was announced on 2026-12-10 in Discussions → Announcements:
  [discussions/6](https://github.com/peterwassmuth/youtube-dashboard-vision/discussions/6), created through the
  GraphQL `createDiscussion` mutation (category `DIC_kwDOV68wbM4DMtw7`); the page answered `HTTP 200` as a
  signed-out visitor. The post explains why the dialogs mattered, lists the shared frame, the one `em` scale, the
  larger targets, the sticky action bar and the menu footer, and states the known limits instead of leaving them
  out. It follows the form of discussions/2 and discussions/5.
- When bumping: change `package.json` and the lockfile root together, commit, then tag that commit with an
  annotated tag whose message says what the milestone contains. Never move an existing tag, and treat pushing
  a tag as the same kind of action as pushing `main` — it needs an explicit instruction.
- Not verified: that a fresh download on another machine runs without the SmartScreen warning (the exe is
  unsigned), and that the portable exe starts from a path with non-ASCII characters.

## License (2026-12-05)

- The project is under the MIT License. `LICENSE` holds the standard text with `Copyright (c) 2026 Peter
  Wassmuth`, and `package.json` declares `"license": "MIT"` to match it. `"private": true` stays: it only stops
  an accidental `npm publish`, not the license.
- The welcome screen used to say `<< © >> 2026 Peter Wassmuth: All rights reserved!`, which contradicts a
  permissive license, so the line now reads `<< © >> 2026 Peter Wassmuth: MIT License`. It is one line in
  `src/App.jsx`; `docs/verification.md` still quotes the old text, because those measurements were taken with
  it.
- Not verified: how GitHub renders the license once the repository is public (the license detection needs the
  web UI, and the repository is private).

## Release 0.1.5.0 (2026-12-26)

- The owner approved the consistent `--ui-scale` model on 2026-12-26 and instructed the full 0.1.5.0 release: version
  bump, changelog/docs, final portable exe, cleanup of the temporary test/scratch folders, verification, one
  release commit, push, and the annotated tag/release. `package.json` and both root version fields of
  `package-lock.json` were raised from `0.1.4` to `0.1.5`.
- The release contains the Social Media dialog and `src/data/socialLinks.js`, the welcome-screen note, the yellow
  inline SVG Add Channel plus (`AddPlusIcon.jsx`), the per-category title color (`CategoryColorModal.jsx`, swatch
  in Manage Categories), the Usage-guide updates, the statistics bar following `--ui-scale` (defect 46), the
  larger scaled welcome card and the consistent scaling applied to seven style files (`animations.css`,
  `components.css`, `layout.css`, `modals.css`, `responsive.css`, `variables.css`, `vision-mode.css`): all type,
  padding, margins, gaps, radii, icons, avatars, cards, sidebar width, header controls, Recent/stats bars, welcome
  card and dialog frame/fields/buttons follow `--ui-scale` together; fixed floors remain only for accessibility
  targets and viewport guards. The channel grid uses
  `repeat(auto-fill, minmax(min(100%, calc(200px * var(--ui-scale))), 1fr))`, so wider windows add columns
  instead of stretching cards.
- `npm run electron:build` (exit 0, usual `html5-*.png` note only) rebuilt the product `dist/index.html`
  (316.57 kB, gzip 95.09 kB, 0 test-data matches) and wrote
  `release/YouTube Dashboard Vision-portable.exe` (93 701 411 bytes, sha256
  `3b1f0e6e48fc6005631aa11f9481cad5e75b871a2d33f2f50826313773622a49`, `VersionInfo` 0.1.5). The v0.1.4.0 exe
  in `release/` was overwritten; the v0.1.1 exe and `release/v0.1.2/` are still beside it.
- Temporary test and scratch folders removed: `release-scaling-eval-tmp/`, `release-smoke-copy-tmp/`,
  `release-smoke-new-tmp/`, `release-verify/` and the contents of `release-smoke-tmp/`, `release-test-tmp/` and
  `release-test/` except one file each. Those three folders still contain only
  `win-unpacked/resources/app.asar`, which a running Visual Studio Code process (PID 7776, confirmed with Windows
  Restart Manager) holds open; the editor was not closed or killed without the owner's permission. The folders
  are untracked, are not part of the release, and can be removed with `rm -rf release-smoke-tmp release-test-tmp
  release-test` once VS Code is closed. Checked again on 2026-12-26 after the release: the same VS Code process
  (PID 7776) was still running and the `rm -rf` attempt failed with `Device or resource busy` for all three
  files, so the cleanup stays pending until the editor is closed.
- The release commit `24837d2` ("chore: release 0.1.5.0 with consistent scaling, category colors and Social
  Media") was pushed to `main`. The annotated tag `v0.1.5.0` (object
  `548ff07067ee1994a266c503033cd00dd3497960`, peeling to `24837d2`) marks that commit and was pushed.
- `v0.1.5.0` is the fourth GitHub Release, release id 498120264
  ([releases/tag/v0.1.5.0](https://github.com/peterwassmuth/youtube-dashboard-vision/releases/tag/v0.1.5.0)). It
  carries `YouTube-Dashboard-Vision-portable.exe` (93 701 411 bytes, sha256 `3b1f0e6e…`, asset id 944908252) and
  `SHA256SUMS.txt` (104 bytes, asset id 944908739). The local exe is
  `release/YouTube Dashboard Vision-portable.exe`; the local checksum file is `release/SHA256SUMS.txt`.
- Checked as a signed-out visitor on 2026-12-26: the release API lists tag `v0.1.5.0` as published (not draft or
  prerelease) with both assets, both download URLs answered `HTTP 200` (93 701 411 and 104 bytes), and
  `sha256sum -c SHA256SUMS.txt` printed `YouTube-Dashboard-Vision-portable.exe: OK`; the release page answered
  `HTTP 200`. The measurements for the exe are in [`docs/verification.md`](verification.md).
- The v0.1.5.0 release was announced on 2026-12-26 in Discussions → Announcements:
  [discussions/7](https://github.com/peterwassmuth/youtube-dashboard-vision/discussions/7), created through the
  GraphQL `createDiscussion` mutation (category `DIC_kwDOV68wbM4DMtw7`). The post explains why consistent scaling
  matters, lists the category colors, Social Media dialog, Add Channel plus, welcome card, scaled statistics
  bar, Usage-guide updates and stricter backup validation, and states the known limits. It follows the form of
  discussions/2, discussions/5 and discussions/6. Read back through the API: right category, matching title and
  body, and the page answered `HTTP 200` as a signed-out visitor.
