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
  source the browser supports.

To add a photo, drop it in `assets-src/photos/`, run the script, and add its
base name to `PHOTOS` in `src/content/profile.ts`.

## Notes

- The animated backgrounds are self-hosted video. They began as two Behance
  GIFs totalling **53 MB** served from a third-party CDN; as VP9/H.264 they
  are **1.3 MB**. The artwork itself is still somebody else's — sort out
  rights, or swap in your own footage, before deploying publicly.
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
