// Regenerates the optimized assets in public/ from the originals in assets-src/.
// Run with: npm run assets
import { execFile } from "node:child_process";
import { readdir, mkdir, stat, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import ffmpeg from "ffmpeg-static";
import sharp from "sharp";

const run = promisify(execFile);
const SRC = "assets-src";
const OUT = "public";

const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

async function sizeOf(file) {
  return (await stat(file)).size;
}

async function photos() {
  const dir = path.join(SRC, "photos");
  const outDir = path.join(OUT, "photos");
  await mkdir(outDir, { recursive: true });

  const files = (await readdir(dir)).filter((f) => /\.(jpe?g|png)$/i.test(f));
  let before = 0;
  let after = 0;

  for (const file of files) {
    const name = path.parse(file).name;
    const input = path.join(dir, file);
    before += await sizeOf(input);

    // 1400w for the lightbox, 560w for the grid cells (280px cell @2x).
    for (const [suffix, width, quality] of [
      ["", 1400, 74],
      ["@sm", 560, 62],
    ]) {
      const output = path.join(outDir, `${name}${suffix}.webp`);
      await sharp(input)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 6, smartSubsample: true })
        .toFile(output);
      after += await sizeOf(output);
    }
    console.log(`  photo ${name}`);
  }

  console.log(`photos: ${kb(before)} -> ${kb(after)}`);
}

async function audio() {
  const dir = path.join(SRC, "audio");
  const outDir = path.join(OUT, "audio");
  await mkdir(outDir, { recursive: true });

  const files = (await readdir(dir)).filter((f) => /\.mp3$/i.test(f));
  let before = 0;
  let after = 0;

  for (const file of files) {
    const input = path.join(dir, file);
    const output = path.join(outDir, file);
    before += await sizeOf(input);

    // Opus at 64k is the primary; MP3 VBR ~100k is the Safari-era fallback.
    // Both keep the low end the analyser reads.
    const opusOut = output.replace(/\.mp3$/, ".webm");

    await run(ffmpeg, [
      "-y", "-hide_banner", "-loglevel", "error",
      "-i", input,
      "-codec:a", "libopus",
      "-b:a", "64k",
      "-vbr", "on",
      "-application", "audio",
      "-map_metadata", "-1",
      opusOut,
    ]);

    await run(ffmpeg, [
      "-y", "-hide_banner", "-loglevel", "error",
      "-i", input,
      "-codec:a", "libmp3lame",
      "-qscale:a", "7",
      "-ar", "44100",
      "-map_metadata", "-1",
      output,
    ]);

    const opusSize = await sizeOf(opusOut);
    const mp3Size = await sizeOf(output);
    after += opusSize;
    console.log(`  audio ${file}  opus ${kb(opusSize)} / mp3 ${kb(mp3Size)}`);
  }

  console.log(`audio: ${kb(before)} -> ${kb(after)}`);
}


async function backgrounds() {
  const dir = path.join(SRC, "video");
  const outDir = path.join(OUT, "video");
  await mkdir(outDir, { recursive: true });

  let files = [];
  try {
    files = (await readdir(dir)).filter((f) => /\.(gif|mp4|mov|webm)$/i.test(f));
  } catch {
    console.log("video: no assets-src/video, skipping");
    return;
  }

  let before = 0;
  let after = 0;

  for (const file of files) {
    const name = path.parse(file).name;
    const input = path.join(dir, file);
    before += await sizeOf(input);

    const webmOut = path.join(outDir, `${name}.webm`);
    const mp4Out = path.join(outDir, `${name}.mp4`);
    const posterOut = path.join(outDir, `${name}.webp`);

    // H.264 refuses odd dimensions, so both axes are forced even. The width
    // is also capped: a background does not need 1080p, and min() means
    // anything already smaller is left alone rather than upscaled. 30fps is
    // plenty for something that sits blurred behind text at 30% opacity.
    const evenDims = "fps=30,scale='min(1280,trunc(iw/2)*2)':-2";

    await run(ffmpeg, [
      "-y", "-hide_banner", "-loglevel", "error",
      "-i", input,
      "-vf", evenDims,
      "-c:v", "libvpx-vp9",
      "-crf", "44",
      "-b:v", "0",
      "-deadline", "good",
      "-cpu-used", "2",
      "-row-mt", "1",
      "-pix_fmt", "yuv420p",
      "-an",
      webmOut,
    ]);

    await run(ffmpeg, [
      "-y", "-hide_banner", "-loglevel", "error",
      "-i", input,
      "-vf", evenDims,
      "-c:v", "libx264",
      "-crf", "28",
      "-preset", "slow",
      "-pix_fmt", "yuv420p",
      "-movflags", "+faststart",
      "-an",
      mp4Out,
    ]);

    // First frame, so something is on screen before the video decodes.
    await run(ffmpeg, [
      "-y", "-hide_banner", "-loglevel", "error",
      "-i", input,
      "-vframes", "1",
      "-vf", evenDims,
      posterOut,
    ]);

    const webmSize = await sizeOf(webmOut);
    const mp4Size = await sizeOf(mp4Out);
    after += webmSize;
    console.log(
      `  video ${name}  webm ${kb(webmSize)} / mp4 ${kb(mp4Size)} / poster ${kb(await sizeOf(posterOut))}`,
    );
  }

  console.log(`video: ${kb(before)} -> ${kb(after)}`);
}


// Windows cursor themes ship .ani (RIFF/ACON) and .cur files. No browser can
// animate a CSS cursor, so each one is unpacked into a horizontal sprite
// sheet plus its real per-frame timings, and the site draws it itself.
//
// The frames inside these files are PNG-compressed icon entries, so they come
// out whole; the only work is finding them and reading the hotspot.
const CURSOR_PX = 96;

function riffChunks(buf, start, end) {
  const out = [];
  let i = start;
  while (i + 8 <= end) {
    const id = buf.toString("latin1", i, i + 4);
    const size = buf.readUInt32LE(i + 4);
    out.push({ id, start: i + 8, end: i + 8 + size });
    i += 8 + size + (size & 1); // chunks are word-aligned
  }
  return out;
}

/** Pick the entry closest to CURSOR_PX out of one icon/cursor directory. */
function pickEntry(ico) {
  const type = ico.readUInt16LE(2);
  const count = ico.readUInt16LE(4);
  let best = null;

  for (let n = 0; n < count; n += 1) {
    const off = 6 + n * 16;
    const w = ico[off] || 256;
    const h = ico[off + 1] || 256;
    // For a CUR directory these two fields are the hotspot, not colour planes.
    const hotX = type === 2 ? ico.readUInt16LE(off + 4) : Math.round(w / 2);
    const hotY = type === 2 ? ico.readUInt16LE(off + 6) : Math.round(h / 2);
    const size = ico.readUInt32LE(off + 8);
    const dataOff = ico.readUInt32LE(off + 12);
    const data = ico.subarray(dataOff, dataOff + size);
    const isPng = data.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    );
    if (!isPng) continue;

    const entry = { w, h, hotX, hotY, data };
    if (!best || Math.abs(w - CURSOR_PX) < Math.abs(best.w - CURSOR_PX)) {
      best = entry;
    }
  }
  return best;
}

function parseAni(buf) {
  if (buf.toString("latin1", 0, 4) !== "RIFF" ||
      buf.toString("latin1", 8, 12) !== "ACON") {
    return null;
  }

  const frames = [];
  let rates = null;
  let seq = null;
  let defaultJiffies = 10;

  for (const chunk of riffChunks(buf, 12, buf.length)) {
    if (chunk.id === "anih") {
      defaultJiffies = buf.readUInt32LE(chunk.start + 28);
    } else if (chunk.id === "rate") {
      rates = [];
      for (let i = chunk.start; i + 4 <= chunk.end; i += 4) {
        rates.push(buf.readUInt32LE(i));
      }
    } else if (chunk.id === "seq ") {
      seq = [];
      for (let i = chunk.start; i + 4 <= chunk.end; i += 4) {
        seq.push(buf.readUInt32LE(i));
      }
    } else if (chunk.id === "LIST" &&
               buf.toString("latin1", chunk.start, chunk.start + 4) === "fram") {
      for (const sub of riffChunks(buf, chunk.start + 4, chunk.end)) {
        if (sub.id !== "icon") continue;
        const entry = pickEntry(buf.subarray(sub.start, sub.end));
        if (entry) frames.push(entry);
      }
    }
  }

  if (frames.length === 0) return null;

  // A "seq" chunk means frames are replayed in a custom order; flatten it so
  // the sheet is a straight run and the site needs no sequence logic.
  const order = seq ?? frames.map((_, i) => i);
  const steps = order.map((frameIndex, step) => ({
    entry: frames[Math.min(frameIndex, frames.length - 1)],
    ms: Math.round(((rates?.[step] ?? defaultJiffies) * 1000) / 60),
  }));

  return steps;
}

async function cursors() {
  const dir = path.join(SRC, "cursor");
  const outDir = path.join(OUT, "cursor");

  let files = [];
  try {
    files = (await readdir(dir)).filter((f) => /\.(ani|cur)$/i.test(f));
  } catch {
    console.log("cursor: no assets-src/cursor, skipping");
    return;
  }
  if (files.length === 0) return;

  await mkdir(outDir, { recursive: true });
  const manifest = {};
  let before = 0;
  let after = 0;

  for (const file of files) {
    const name = path.parse(file).name;
    const input = path.join(dir, file);
    const buf = await readFile(input);
    before += buf.length;

    const steps = parseAni(buf) ??
      (() => {
        const entry = pickEntry(buf);
        return entry ? [{ entry, ms: 0 }] : null;
      })();

    if (!steps) {
      console.log(`  cursor ${name}: no PNG frames, skipped`);
      continue;
    }

    // One row, one frame per cell, every cell the same width so the site can
    // step through it with background-position alone.
    const cell = Math.max(...steps.map((s) => s.entry.w));
    const sheet = await sharp({
      create: {
        width: cell * steps.length,
        height: cell,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite(
        await Promise.all(
          steps.map(async (s, i) => ({
            input: await sharp(s.entry.data).resize(cell, cell, {
              fit: "contain",
              background: { r: 0, g: 0, b: 0, alpha: 0 },
            }).toBuffer(),
            left: i * cell,
            top: 0,
          })),
        ),
      )
      .webp({ quality: 88, alphaQuality: 90, effort: 5 })
      .toBuffer();

    const outFile = path.join(outDir, `${name}.webp`);
    await writeFile(outFile, sheet);
    after += sheet.length;

    const first = steps[0].entry;
    manifest[name] = {
      src: `/cursor/${name}.webp`,
      cell,
      frames: steps.length,
      // Hotspot as a fraction, so the site can place it at any rendered size.
      hotX: +(first.hotX / first.w).toFixed(4),
      hotY: +(first.hotY / first.h).toFixed(4),
      durations: steps.map((s) => s.ms),
    };

    console.log(
      `  cursor ${name}  ${steps.length} frame(s) @ ${cell}px  ${kb(sheet.length)}`,
    );
  }

  await writeFile(
    path.join(outDir, "cursors.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
  console.log(`cursor: ${kb(before)} -> ${kb(after)}`);
}

// The social card. Open Graph wants one absolute image, and it has to be a
// format every scraper reads: LinkedIn does not render the WebP the rest of
// the site is built on, so this single image stays JPEG. 1200x630 is the
// ratio the major scrapers crop to, and `attention` picks the crop window
// by saliency rather than chopping the centre out.
async function og() {
  const src = path.join(SRC, "photos", "dunes.jpg");
  const out = path.join(OUT, "og.jpg");

  await sharp(src)
    .resize(1200, 630, { fit: "cover", position: "attention" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(out);

  console.log(`og: og.jpg ${kb(await sizeOf(out))}`);
}

// `npm run assets -- --only=video` re-runs one step. Without it every run
// re-encodes everything, and Opus is not byte-deterministic, so untouched
// audio shows up as changed in git.
const only = process.argv.slice(2)
  .filter((a) => a.startsWith("--only="))
  .map((a) => a.slice(7));
const wants = (step) => only.length === 0 || only.includes(step);

if (wants("photos")) await photos();
if (wants("audio")) await audio();
if (wants("video")) await backgrounds();
if (wants("cursor")) await cursors();
if (wants("og")) await og();
