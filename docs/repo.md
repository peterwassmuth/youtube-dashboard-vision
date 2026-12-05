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

## Versioning (2026-12-03)

- `package.json` and the root of `package-lock.json` both say `0.1.0` (commit `adc1e31`). The series starts at
  0.1.0 rather than 1.0.0 because the behaviour is documented but not yet protected by automated regression
  checks, and accessibility has not been verified with a real screen reader; 1.0.0 is reserved for that state.
- The tag `v0.1.0` is annotated: object `0a5e3bf92180dc81aa89f7dd8e874d11704b3f28`, peeling to
  `adc1e31e870e08a57c7b63c6ec1ff6b7e148742f` (the version-bump commit), message "v0.1.0 - infrastructure
  baseline". It is pushed and identical on the remote (`refs/tags/v0.1.0` = `0a5e3bf…`, `v0.1.0^{}` =
  `adc1e31…`).
- No GitHub Release has been created. That is deliberate: it waits until the repository is public or an exe
  artifact exists whose metadata matches the tag, because a Release without a downloadable artifact saying
  0.1.0 would describe something nobody can fetch.
- When bumping: change `package.json` and the lockfile root together, commit, then tag that commit with an
  annotated tag whose message says what the milestone contains. Never move an existing tag, and treat pushing
  a tag as the same kind of action as pushing `main` — it needs an explicit instruction.
- Not verified: that GitHub shows the tag as a Release without manual steps (that needs the web UI or an
  authenticated `gh`, which is not installed here).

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
