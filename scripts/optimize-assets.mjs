// Regenerates the optimized assets in public/ from the originals in assets-src/.
// Run with: npm run assets
import { execFile } from "node:child_process";
import { readdir, mkdir, stat } from "node:fs/promises";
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

    // H.264 refuses odd dimensions, and these GIFs are 893px wide.
    const evenDims = "scale=trunc(iw/2)*2:trunc(ih/2)*2";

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

await photos();
await audio();
await backgrounds();
