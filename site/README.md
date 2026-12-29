# Tidal Grid · Desktop launch site

The release notes and downloads are available in [English](../docs/DESKTOP.md) and [简体中文](../docs/DESKTOP.zh-CN.md). The browser trial stays at [its original address](https://grid-dispatch-simulation-cockpit.vercel.app/) with its own save origin and version number.

## Build from the public checkout

Node.js 22 or later is sufficient. There is no package installation for this site.

```sh
node site/build.mjs
node site/check.mjs
```

Serve `site/dist` as the root of a static site. The English entry point is `/`, Chinese is `/zh/`. Both accept `?lang=en` or `?lang=zh`. Links to downloads work without JavaScript. Images come from the game and its promotional artwork. The 32-second launch trailer includes original music. The two gameplay clips with on-screen instructions are silent. All three load only on request. The bundled Barlow fonts use the [SIL Open Font License](fonts/OFL.txt).

## Release checks

- Keep the public installer metadata in `assets.json` aligned with the public GitHub prerelease. `release.mjs` holds the tag and exact platform names. Pass the folder containing all four downloaded packages and their checksum list to `node site/check.mjs /path/to/downloads` to verify byte counts and SHA-256 values locally.
- Update the two desktop guides, both project READMEs, the language-specific media, the landing copy and the GitHub release body together. Keep the original web trial on its own version.
- For a dedicated Vercel project use this directory as the root. Only its static output is served. Set `SITE_ORIGIN` to the confirmed HTTPS origin without a trailing slash to enable absolute sharing links. Leave it unset for local previews. Never repoint the web trial project or replace its root build.
- Check `/#download`, `/zh/#download`, the language switch, the in-game captures, video seeking and anonymous access to all release downloads. This directory contains no game save data, backend, private repository links or installers.
