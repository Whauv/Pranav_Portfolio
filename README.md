# Pranav's Portfolio

An editorial, story-driven portfolio built with React, TypeScript, and Vite.

The site is designed as a cinematic narrative rather than a standard project grid. It combines animated cyberpunk backgrounds, chapter-based storytelling, guided page flow, hover motion, a soundtrack controller, and editorial typography.

## Stack

- React 18
- TypeScript
- Vite
- Vanilla browser APIs for reveal animations, counters, cursor motion, and guided scroll behavior

## Features

- Full-screen intro scene with gated story entry
- Multi-page narrative flow inside a single portfolio experience
- Fixed animated illustrated background treatment
- Editorial layout for story, timeline, projects, and contact
- Scroll-triggered text reveals
- Milestone counter animations
- Desktop custom cursor
- Guided scroll toggle
- YouTube-powered soundtrack control

## Getting Started

### Install dependencies

```powershell
npm.cmd install
```

### Start the dev server

```powershell
npm.cmd run dev
```

Vite will print a local URL, usually `http://localhost:5173`.

### Build for production

```powershell
npm.cmd run build
```

### Preview the production build

```powershell
npm.cmd run preview
```

## Project Structure

```text
P_Portfolio/
├─ src/
│  ├─ App.tsx
│  ├─ main.tsx
│  └─ styles.css
├─ index.html
├─ package.json
├─ tsconfig.json
├─ tsconfig.node.json
└─ vite.config.ts
```

## Assets

Optimized assets live in `public/` and are committed. They are generated from
originals in `assets-src/`, which is **not** committed — keep your originals
there locally (or anywhere) and regenerate with:

```powershell
npm.cmd run assets
```

That script (`scripts/optimize-assets.mjs`) produces:

- **Photos** → WebP at two widths: `name.webp` (1400w, lightbox) and
  `name@sm.webp` (560w, grid). The grid uses `srcset` so it only pulls the
  small one.
- **Audio** → Opus/WebM at 64k (primary) plus an MP3 VBR ~100k fallback for
  browsers without Opus-in-WebM. `useMixtape` picks via `canPlayType`.
- **Backgrounds** → VP9/WebM (primary) plus H.264/MP4, and a WebP poster
  frame from frame one. Drop a `.gif`, `.mp4` or `.mov` in
  `assets-src/video/` and the `BackgroundLoop` component picks whichever
  source the browser supports. Output width is capped at 1280.
- **Cursors** → Windows `.ani`/`.cur` files in `assets-src/cursor/` are
  unpacked into horizontal WebP sprite sheets plus `cursors.json`, which
  carries each one's frame count, hotspot and per-frame timings. No browser
  can animate a CSS cursor, so `App.tsx` hides the native pointer and draws
  the frames itself.

To add a photo, drop it in `assets-src/photos/`, run the script, and add its
base name to `PHOTOS` in `src/content/profile.ts`.

## Notes

- Both backgrounds are self-hosted video loops: the hero (20.6 MB of 1080p
  in, 390 KB of WebM out) and the story screen (183 MB of 4K60 in, 1.6 MB
  out, capped to 1280 wide at 30fps). `?bg=procedural` swaps both for
  `ProceduralBackdrop`, a canvas backdrop that ships no asset at all, and is
  the fallback if the footage ever has to come out.
- **Third-party artwork, unresolved.** Three things on this site belong to
  other people and need rights sorted before it is deployed publicly:
  the hero loop (pixel-lofi city, from moewalls.com), the story loop
  (night-city pixel, also from moewalls.com) and the pointer
  (Rimuru Tempest Slime Cursor Set by Cursors-4U.com, with the busy
  animation derived from a sprite by @yagochavez on DeviantArt). The cursor
  set is **CC Attribution-NonCommercial 4.0** — see
  `assets-src/cursor/LICENSE.txt` — so it requires visible credit and, on a
  strict reading, does not cover a portfolio used to win work. The depicted
  character is separately copyrighted and no CC licence from a fan-art site
  can grant rights to it.
- Audio starts only on an explicit click, so browser autoplay rules do not
  apply. The Web Audio graph is built inside that first gesture.
- The soundtrack files are commercial tracks; sort out licensing before
  deploying this publicly.

## Customization

The main content and interactions are defined in:

- `src/App.tsx`
- `src/styles.css`

If you want to update story content, page sections, project entries, or contact links, `src/App.tsx` is the primary file.

If you want to refine typography, spacing, motion, overlays, or interaction styling, use `src/styles.css`.
