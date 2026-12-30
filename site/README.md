# Tidal Grid · 0.2 Alpha 2

[Play in English](https://tidal-grid.vercel.app/play/?lang=en) · [中文开玩](https://tidal-grid.vercel.app/play/?lang=zh) · [Desktop installers](https://tidal-grid.vercel.app/#download) · [Full HTML and four drills](https://tidal-grid.vercel.app/#offline) · [中文下载](https://tidal-grid.vercel.app/zh/#offline)

Read the [English guide](../docs/DESKTOP.md) or [中文指南](../docs/DESKTOP.zh-CN.md). The [original trial](https://grid-dispatch-simulation-cockpit.vercel.app/) retains its own origin, release cycle and saves.

## Build from the public checkout

Use Node.js 22 or later at the repository root. No package installation or GitHub credentials are required.

```sh
node site/build.mjs
node site/check.mjs
```

During the build, Node downloads the full [Portable ZIP](https://github.com/uukuguy/Tidal-Grid/releases/download/studio-v0.2.0-alpha.2/TidalGridStudio-0.2-Alpha2-5462ed3-Portable.zip) from the public prerelease. For an offline build, set `TIDAL_PORTABLE` to the downloaded ZIP path. The builder checks the size and SHA-256 digest of the ZIP and the enclosed HTML before extracting the compiled client, styles, fonts and original WebP images. It retains the third-party notices. The game loads assets from its own origin and needs no release API at runtime.

If your network requires `HTTPS_PROXY`, use `node --use-env-proxy site/build.mjs` on Node versions that list that flag in `node --help`. You can also use `TIDAL_PORTABLE` on an offline machine. Keep any proxy credentials out of the checkout.

Serve `site/dist` as a static root. The English and Chinese launch pages live at `/` and `/zh/`. The three South Port scenes show the outage, the first transfer and the overloaded tie. Select a frame to inspect the uncropped capture. The 32-second trailer has an original score. Both gameplay guides are silent. Videos load on request. The Barlow fonts use the [SIL Open Font License](fonts/OFL.txt).

- The loader allows same-origin frames and local `blob:` URLs. WebKit checks the parent frame policy on JSON downloads. The game itself keeps `connect-src 'none'`. When testing a new build, play an old watch at the same address, upgrade, export both formats, import a full profile, restart and undo. Check this in WebKit as well as Firefox and Chromium.
- `/play/?lang=en` and `/play/?lang=zh` open the same game and browser profile. The loader scales one same-origin desk on resize. See `vercel.json` for framing and cache headers.
- `#cranes` compares three measured settings at the start of the Yungang campaign. The estimates assume continuous service. Changing the example never issues an order, writes a save or loads the game.
- `#download` and `#offline` contain ordinary links to the public release. Downloads work with JavaScript disabled. Autosaves stay local. Use [Settings and saves](../docs/DESKTOP.md#saves) to move a profile or one watch between full editions. The drills and original trial retain their own backup formats.
- The browser game works best with a mouse and a wide screen. Use the offline HTML to play without a connection. Local file storage depends on the browser and the file path.

## Production checks · 2026-12-30

All 121 production files matched a fresh checkout of [the Alpha 2 release](https://github.com/uukuguy/Tidal-Grid/tree/dcd2954a6da387c39e12725986c0acd2fc35f393/site) built with the public ZIP. We checked 44 public destinations and clicked all eight release downloads without signing in. Filenames, sizes and SHA-256 matched. Both languages passed at 15 viewport sizes, with the crane comparison checked at 12 sizes per language.

The same watch moved from the website at 06:04 to the installed Linux build at 06:05 and the offline HTML at 06:06. After importing it on the website, we reloaded and undid the import back to 06:04. The original trial retained its own watch and dispatcher. The Windows and macOS checks covered package contents and architecture. Native testing on those systems is still pending. See the [release checks](../docs/validation/studio-alpha2.json) and [deployment notes](../docs/VERCEL.md).

## Publish and verify

1. Keep `assets.json`, `web-files.json` and `release.mjs` aligned with the public prerelease. To verify all eight release assets, put the four installers, two ZIPs and both checksum lists in a folder, then run `node site/check.mjs /path/to/downloads`. This also checks the HTML in each ZIP.
2. Update both player guides, both project READMEs, the localized media and copy, and the GitHub release notes. Publish only the contents of `site/` to the dedicated `tidal-grid` project. It runs `node build.mjs` and serves `dist`. Set `SITE_ORIGIN=https://tidal-grid.vercel.app` in production for canonical, language and social links. The repository root builds the separate original trial.
3. In a signed-out browser test both languages, all three captures, clip seeking and downloads. Start a watch, advance the clock and reopen it paused. Verify the original trial’s version and resume an existing watch on its original domain. Keep the site free of save data, credentials, private links and development sources.
