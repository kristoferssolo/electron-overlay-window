# Fork notes

`master` of this fork is upstream
[`scalpelpoe/electron-overlay-window`](https://github.com/scalpelpoe/electron-overlay-window)
`master` with the open Wayland pull requests merged in, so Scalpel can ship a
working Wayland build before upstream review finishes.

## What differs from upstream

| Upstream PR | Branch | Adds |
|---|---|---|
| [#14](https://github.com/scalpelpoe/electron-overlay-window/pull/14) | `feat/wayland-layer-shell-overlays` | Overlays as `zwlr_layer_shell_v1` surfaces; apps can supply their own tracker |
| [#15](https://github.com/scalpelpoe/electron-overlay-window/pull/15) | `feat/wayland-native-input` | evdev input, screencopy capture and typing (virtual keyboard or uinput) without an X server |
| [#8](https://github.com/scalpelpoe/electron-overlay-window/pull/8) | `feat/kde-wayland` | KWin window tracking through a KWin script; input through the RemoteDesktop portal. Untested on Plasma |
| [#16](https://github.com/scalpelpoe/electron-overlay-window/pull/16) | `ci/github-release` | A `v*` tag attaches the packed tarball to a GitHub release; `skipLibCheck`; Windows runner pinned to `windows-2022` |

Each PR is merged with `--no-ff`, so `git log --first-parent master` shows one
merge per PR. The PR branches themselves are never rewritten here. `dist/` is
tracked compiled output and is regenerated with `npx tsc` after every merge.

#14 and #15 were merged at `4817976` and `1c5bbba`. Upstream review later split
them into a six-branch stack (`feat/wayland-layer-shell-overlays` through
`feat/wayland-screen-capture`) whose end state has the same `src/` as
`1c5bbba`. Do not merge those branches here one by one: the early ones are
subsets of what `master` already has and conflict.

## Installing

Depend on a GitHub release tarball of this fork when one exists, otherwise on
a pinned commit:

```json
"electron-overlay-window": "https://github.com/kristoferssolo/electron-overlay-window/releases/download/v<version>/electron-overlay-window-<version>.tgz"
"electron-overlay-window": "https://codeload.github.com/kristoferssolo/electron-overlay-window/tar.gz/<commit>"
```

A commit tarball has no prebuilds, so installing compiles the addon and, on
Linux, `overlay-wayland-host`. That needs a C compiler, Python for node-gyp,
and the development packages for `xcb`, `wayland-client`, `wayland-cursor`,
`xkbcommon` and `wayland-scanner` (Debian: `libxcb1-dev libwayland-dev
libwayland-bin libxkbcommon-dev`). `dbus-1` enables KWin tracking and
`libei-1.0` the RemoteDesktop portal; both are optional. Without the Wayland
packages the host is skipped and only X11 works. Electron apps should rebuild
the package for Electron (`electron-rebuild`), which also builds the host.

## Re-syncing with upstream

1. `git fetch upstream origin`, then branch from `origin/master`.
2. `git merge upstream/master`.
3. For each PR above that upstream merged: if its merge is already in
   `upstream/master`, drop its row here; nothing needs reverting, because the
   upstream merge contains the same commits. If upstream squashed or rebased
   it, resolve conflicts in favor of upstream.
4. For each PR still open whose branch moved, compare first:
   `git diff <merged head> <new head> -- src binding.gyp`. Merge only when it
   differs; for a split stack, merge only its last branch.
   If upstream stops tracking `dist/` (#17), keep it here: commit tarballs
   install without compiling TypeScript.
5. `npm ci`, `npx node-gyp rebuild`, `npm test`. `git status` must stay clean
   after `npm test`, which proves `dist/` matches the sources.
6. Fast-forward `master` to the result and push. Never force-push `master`.
7. Bump the Scalpel fork's pin to the new commit or release.

When every PR has landed, `master` equals upstream again and this file goes.
