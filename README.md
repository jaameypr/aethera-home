# aethera-home

The homepage of [Aethera](https://github.com/jaameypr/aethera-next), the open-source panel for Minecraft servers that you host yourself.

## The idea

The page is a cross-section of a world. It starts in daylight and digs down, layer by layer, to bedrock: the sky holds the promise (one command), the soil the setup, the stone the daily work with a server, the deep layers what only larger setups need (more machines, addresses by name, whole networks).

Two voices, kept apart:

- **The world** is pixel art: blocky, flat tones, hard edges. It moves in whole pixels and only as an answer to a scroll or a click. It stays present below the surface too: every layer has its own grain, and in the rock there are caves with water or lava, torches, ore, a shaft with a ladder (on wide screens) and, at the very bottom, bedrock.
- **The product** is shown as small pieces of the panel's interface, rebuilt in code with example data. There are no screenshots.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build
```

Before writing code, read `AGENTS.md`: this Next.js is newer than most examples.

The imprint reads its fields from the environment (see `.env.example`).

## How it is built

- Next.js (App Router) and Tailwind CSS. Almost everything is rendered on the server; the few interactive pieces (`"use client"`) are the copy button, the installer's playback, the server model, the move model, the chest in the bedrock and the notifications. The pickers and view switches are radio buttons and CSS.
- `app/globals.css` holds the tokens: one art pixel (`--px`), the layers with their colours, the durations and the one easing curve.
- `components/pixel/` holds the drawings. Sprites are rows of characters turned into SVG rectangles (`sprites.tsx`, `props.tsx`). The ground, the bands between the layers, the caves, the light of the torches and the bedrock are computed pixel by pixel at build time (`strata.ts`, seeded, so every build draws the same) and encoded as small PNGs. `world.ts` names them all and makes one stylesheet of them (`/world.css`, a file written at build time), so each picture is sent once; `Scenery.tsx` places them.
- Notifications look like the panel's (a block in the corner, with the sheep). Any part of the page raises one with `toast()` from `lib/toast.ts`; `components/site/Toaster.tsx` shows it.
- `scripts/make-icons.mjs` draws the favicon from the pixel mark.
- The page makes no request to anyone else: the fonts come from npm packages into the build, and there are no analytics, cookies or CDNs.
- Everything can be read without JavaScript (the models that answer to a click need it), used by keyboard, and watched with reduced motion (then nothing travels).

## Fonts

| Font | Use | Licence |
|------|-----|---------|
| [Jersey 10](https://github.com/scfried/soft-type-jersey) | headlines | SIL Open Font License 1.1, © 2023 The Soft Type Project Authors |
| [Geist Sans, Geist Mono](https://github.com/vercel/geist-font) | text, code | SIL Open Font License 1.1, © 2023 Vercel, in collaboration with basement.studio |

## Deploying

A push to `master` deploys the live site (`.github/workflows/deploy.yml`). Work on a branch and open a pull request.

## Not affiliated

All pixel art here is drawn for this page; no texture, font, logo or other asset of the game is used. Aethera is not an official Minecraft product and is not approved by or associated with Mojang or Microsoft.
