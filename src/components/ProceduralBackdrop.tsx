import { useEffect, useRef } from "react";

/**
 * A background with no asset and no licence: everything here is drawn.
 *
 * It reads --bass, which `useMixtape` already writes from the live analyser,
 * so the skyline, the sun and the traffic move with whatever is playing.
 *
 * The expensive parts - three parallax skylines, their reflection, the film
 * grain - are rendered once into offscreen canvases on resize. Each frame
 * only blits those and draws the handful of things that actually move.
 *
 * Two variants, deliberately different jobs:
 *   intro - the hero. Low horizon, banded sun, full colour.
 *   story - sits behind body text. High horizon, no sun, half the contrast.
 */
type Variant = "intro" | "story";

interface Settings {
  horizon: number;
  sun: boolean;
  stars: number;
  /** Master contrast. Story has to stay behind paragraphs. */
  gain: number;
  traffic: number;
}

const SETTINGS: Record<Variant, Settings> = {
  intro: { horizon: 0.64, sun: true, stars: 140, gain: 1, traffic: 16 },
  story: { horizon: 0.42, sun: false, stars: 70, gain: 0.5, traffic: 9 },
};

// A background does not need 60fps at retina density.
const TARGET_FPS = 30;
const MAX_DPR = 1.5;

/** Deterministic noise, so the city is identical on every load. */
function rnd(i: number, salt: number) {
  const n = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

interface LayerSpec {
  salt: number;
  /** Fraction of canvas height the tallest tower reaches. */
  tall: number;
  minW: number;
  maxW: number;
  body: string;
  /** Lit windows per tower, 0-1. */
  density: number;
  warm: boolean;
  neon: boolean;
  parallax: number;
  alpha: number;
}

const LAYERS: LayerSpec[] = [
  {
    salt: 11,
    tall: 0.5,
    minW: 0.012,
    maxW: 0.03,
    body: "#1a1038",
    density: 0.3,
    warm: false,
    neon: false,
    parallax: 0.004,
    alpha: 0.55,
  },
  {
    salt: 27,
    tall: 0.78,
    minW: 0.02,
    maxW: 0.05,
    body: "#0e0824",
    density: 0.42,
    warm: true,
    neon: true,
    parallax: 0.011,
    alpha: 0.85,
  },
  {
    salt: 43,
    tall: 1,
    minW: 0.03,
    maxW: 0.08,
    body: "#05030f",
    density: 0.26,
    warm: true,
    neon: true,
    parallax: 0.026,
    alpha: 1,
  },
];

/** One skyline band, drawn once and then only blitted. Towers that cross the
 *  right edge are repeated on the left so the strip tiles seamlessly. */
function buildSkyline(width: number, height: number, spec: LayerSpec) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(width));
  canvas.height = Math.max(1, Math.floor(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const drawTower = (x: number, w: number, h: number, i: number) => {
    ctx.fillStyle = spec.body;
    ctx.fillRect(x, height - h, w, h);

    // Lit windows. Small and on a tight pitch, or they stop reading as
    // windows and turn into blocks that fight the text in front of them.
    const cell = Math.max(1.5, Math.min(3.4, w * 0.06));
    const pitchX = cell * 2.6;
    const pitchY = cell * 3.4;
    const inset = Math.max(cell, w * 0.12);
    const cols = Math.max(1, Math.floor((w - inset * 2) / pitchX));
    const rows = Math.max(1, Math.floor((h - cell * 4) / pitchY));
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        if (rnd(i * 97 + c * 13 + r * 7, spec.salt) > spec.density) continue;
        const shade = rnd(i * 31 + c * 5 + r * 3, spec.salt + 1);
        ctx.fillStyle = spec.warm
          ? `rgba(255, ${160 + Math.floor(shade * 70)}, ${110 + Math.floor(shade * 60)}, ${0.22 + shade * 0.34})`
          : `rgba(${130 + Math.floor(shade * 50)}, 220, 255, ${0.16 + shade * 0.26})`;
        ctx.fillRect(
          x + inset + c * pitchX,
          height - h + cell * 2 + r * pitchY,
          cell,
          cell * 1.3,
        );
      }
    }

    // The odd neon strip, the thing that makes a skyline read as a city.
    if (spec.neon && rnd(i, spec.salt + 5) > 0.74) {
      const hot = rnd(i, spec.salt + 6) > 0.5 ? "#ff4fd8" : "#5ef2ff";
      const sy = height - h + h * (0.1 + rnd(i, spec.salt + 7) * 0.5);
      ctx.shadowColor = hot;
      ctx.shadowBlur = 12;
      ctx.fillStyle = hot;
      ctx.fillRect(x + w * 0.2, sy, w * 0.6, Math.max(2, h * 0.012));
      ctx.shadowBlur = 0;
    }

    // Antenna with a beacon.
    if (rnd(i, spec.salt + 9) > 0.82) {
      const mast = h * 0.12;
      ctx.fillStyle = spec.body;
      ctx.fillRect(x + w * 0.46, height - h - mast, Math.max(1, w * 0.05), mast);
      ctx.fillStyle = "rgba(255, 90, 120, 0.85)";
      ctx.beginPath();
      ctx.arc(x + w * 0.48, height - h - mast, Math.max(1, w * 0.05), 0, Math.PI * 2);
      ctx.fill();
    }
  };

  let x = 0;
  let i = 0;
  while (x < width) {
    const w = width * (spec.minW + rnd(i, spec.salt) * (spec.maxW - spec.minW));
    const h = height * (0.22 + rnd(i, spec.salt + 2) * (spec.tall - 0.22));
    drawTower(x, w, h, i);
    // Repeat anything crossing the seam, so the strip can wrap.
    if (x + w > width) drawTower(x - width, w, h, i);
    x += w + width * 0.004;
    i += 1;
  }

  return canvas;
}

/** Palm silhouettes along the horizon. Pure genre, straight off the
 *  reference frames, and they sell the depth better than another tower. */
function buildPalms(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(width));
  canvas.height = Math.max(1, Math.floor(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.strokeStyle = "#04020c";
  ctx.fillStyle = "#04020c";

  const count = Math.max(4, Math.round(width / 260));
  for (let i = 0; i < count; i += 1) {
    const x = (rnd(i, 61) * 1.1 - 0.05) * width;
    const trunk = height * (0.45 + rnd(i, 62) * 0.5);
    const lean = (rnd(i, 63) - 0.5) * trunk * 0.22;

    ctx.lineWidth = Math.max(1.5, height * 0.018);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, height);
    ctx.quadraticCurveTo(x + lean * 0.4, height - trunk * 0.6, x + lean, height - trunk);
    ctx.stroke();

    const fronds = 7;
    const span = trunk * 0.42;
    for (let f = 0; f < fronds; f += 1) {
      const a = Math.PI + (f / (fronds - 1)) * Math.PI;
      const droop = span * (0.55 + rnd(i * 9 + f, 64) * 0.45);
      ctx.lineWidth = Math.max(1, height * 0.012);
      ctx.beginPath();
      ctx.moveTo(x + lean, height - trunk);
      ctx.quadraticCurveTo(
        x + lean + Math.cos(a) * droop * 0.7,
        height - trunk + Math.sin(a) * droop * 0.5 - droop * 0.3,
        x + lean + Math.cos(a) * droop,
        height - trunk + Math.abs(Math.sin(a)) * droop * 0.35 + droop * 0.18,
      );
      ctx.stroke();
    }
  }

  return canvas;
}

/** A grain tile, used as a repeating pattern. Rebuilt only on resize. */
function buildGrain() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = 120 + Math.random() * 135;
    image.data[i] = v;
    image.data[i + 1] = v;
    image.data[i + 2] = v;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

interface Car {
  t: number;
  lane: number;
  speed: number;
  away: boolean;
}

export function ProceduralBackdrop({ variant }: { variant: Variant }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const cfg = SETTINGS[variant];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;

    let raf = 0;
    let width = 0;
    let height = 0;
    let horizon = 0;
    let last = 0;
    let bass = 0;

    let skylines: HTMLCanvasElement[] = [];
    let palms: HTMLCanvasElement | null = null;
    let grainPattern: CanvasPattern | null = null;
    let vignette: CanvasGradient | null = null;

    const stars = Array.from({ length: cfg.stars }, (_, i) => ({
      x: rnd(i, 1),
      y: rnd(i, 2) * 0.85,
      r: rnd(i, 3) * 1.2 + 0.3,
      phase: rnd(i, 4) * Math.PI * 2,
    }));

    const clouds = Array.from({ length: 7 }, (_, i) => ({
      x: rnd(i, 71),
      y: rnd(i, 72) * 0.7,
      w: 0.25 + rnd(i, 73) * 0.4,
      h: 0.04 + rnd(i, 74) * 0.07,
      speed: 0.004 + rnd(i, 75) * 0.008,
      hue: rnd(i, 76) > 0.5 ? "255, 79, 216" : "122, 90, 255",
    }));

    const cars: Car[] = Array.from({ length: cfg.traffic }, (_, i) => ({
      t: rnd(i, 81),
      lane: rnd(i, 82) > 0.5 ? 1 : -1,
      speed: 0.05 + rnd(i, 83) * 0.09,
      away: rnd(i, 84) > 0.5,
    }));

    const rebuild = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      horizon = height * cfg.horizon;

      // Each band is a little taller than the one behind it.
      skylines = LAYERS.map((spec, i) =>
        buildSkyline(width, horizon * (0.3 + i * 0.12), spec),
      );
      palms = buildPalms(width, horizon * 0.26);

      const grain = ctx.createPattern(buildGrain(), "repeat");
      grainPattern = grain;

      vignette = ctx.createRadialGradient(
        width / 2,
        height * 0.5,
        Math.min(width, height) * 0.25,
        width / 2,
        height * 0.5,
        Math.max(width, height) * 0.78,
      );
      vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
      vignette.addColorStop(1, "rgba(0, 0, 0, 0.72)");
    };

    rebuild();
    const observer = new ResizeObserver(rebuild);
    observer.observe(canvas);

    /** Blit a strip twice so it wraps as it scrolls. */
    const blitWrapped = (
      strip: HTMLCanvasElement,
      offset: number,
      y: number,
      alpha: number,
      flip = false,
    ) => {
      const shift = ((offset % width) + width) % width;
      ctx.globalAlpha = alpha;
      ctx.save();
      if (flip) {
        ctx.translate(0, y * 2 + strip.height);
        ctx.scale(1, -1);
      }
      ctx.drawImage(strip, -shift, y, width, strip.height);
      ctx.drawImage(strip, width - shift, y, width, strip.height);
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);

      if (now - last < 1000 / TARGET_FPS) return;
      const frame = Math.min(now - last, 100);
      last = now;
      if (!width || !height) return;

      const target = parseFloat(
        getComputedStyle(root).getPropertyValue("--bass") || "0",
      );
      // Smooth again locally: the backdrop should swell, not stutter.
      bass += ((Number.isFinite(target) ? target : 0) - bass) * 0.18;
      const b = bass * cfg.gain;
      const g = cfg.gain;

      const t = reduced.matches ? 0 : now / 1000;

      // ---- Sky -------------------------------------------------------
      const sky = ctx.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, "#04040c");
      sky.addColorStop(0.42, "#1b0f3a");
      sky.addColorStop(0.78, `rgba(108, 46, 150, ${0.55 + b * 0.2})`);
      sky.addColorStop(1, `rgba(255, 110, 180, ${0.3 + b * 0.25})`);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, horizon);

      // ---- Stars -----------------------------------------------------
      ctx.fillStyle = "#cfe8ff";
      for (const s of stars) {
        const tw = 0.32 + Math.sin(t * 1.3 + s.phase) * 0.3;
        if (tw <= 0) continue;
        ctx.globalAlpha = tw * 0.7 * g;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * horizon, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // ---- Banded sun ------------------------------------------------
      if (cfg.sun) {
        const r = Math.min(width, height) * (0.18 + b * 0.02);
        // Off the centre line on purpose. Centred, it sat directly behind the
        // headline and its warm face read as a beige slab through the text;
        // out here it fills the emptier side and the city occludes the rest.
        const cx = width * 0.73;
        const cy = horizon - r * 0.1;

        const glow = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 2.4);
        glow.addColorStop(0, `rgba(255, 90, 200, ${0.26 + b * 0.2})`);
        glow.addColorStop(1, "rgba(255, 90, 200, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(cx - r * 2.4, cy - r * 2.4, r * 4.8, r * 4.8);

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        const face = ctx.createLinearGradient(0, cy - r, 0, cy + r);
        face.addColorStop(0, "#ffb86b");
        face.addColorStop(0.34, "#ff6a7d");
        face.addColorStop(0.66, "#ff4fd8");
        face.addColorStop(1, "#7a3bff");
        ctx.fillStyle = face;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        // Punch the gaps out.
        ctx.globalCompositeOperation = "destination-out";
        for (let i = 0; i < 9; i += 1) {
          const y = cy + r * (0.02 + i * 0.115);
          ctx.fillRect(cx - r, y, r * 2, r * (0.008 + i * 0.012));
        }
        ctx.restore();
      }

      // ---- Drifting cloud bands --------------------------------------
      for (const c of clouds) {
        const cx = (((c.x + t * c.speed) % 1.4) - 0.2) * width;
        const cy = c.y * horizon;
        const cw = c.w * width;
        const ch = c.h * horizon;
        const band = ctx.createRadialGradient(cx, cy, 0, cx, cy, cw * 0.5);
        band.addColorStop(0, `rgba(${c.hue}, ${(0.12 + b * 0.1) * g})`);
        band.addColorStop(1, `rgba(${c.hue}, 0)`);
        ctx.fillStyle = band;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ch / (cw * 0.5));
        ctx.beginPath();
        ctx.arc(0, 0, cw * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // ---- Skylines, back to front -----------------------------------
      skylines.forEach((strip, i) => {
        const spec = LAYERS[i];
        blitWrapped(
          strip,
          t * width * spec.parallax,
          horizon - strip.height,
          spec.alpha * (0.75 + g * 0.25),
        );
      });
      if (palms) {
        blitWrapped(palms, t * width * 0.03, horizon - palms.height, 1);
      }

      // ---- Ground ----------------------------------------------------
      const road = ctx.createLinearGradient(0, horizon, 0, height);
      road.addColorStop(0, "#120a28");
      road.addColorStop(0.35, "#070414");
      road.addColorStop(1, "#03020a");
      ctx.fillStyle = road;
      ctx.fillRect(0, horizon, width, height - horizon);

      // ---- Wet reflection of the nearest two bands --------------------
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizon, width, (height - horizon) * 0.55);
      ctx.clip();
      skylines.slice(1).forEach((strip, i) => {
        const spec = LAYERS[i + 1];
        blitWrapped(
          strip,
          t * width * spec.parallax,
          horizon,
          0.2 * g,
          true,
        );
      });
      // Smear it into water with horizontal cuts.
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      for (let y = horizon; y < horizon + (height - horizon) * 0.55; y += 5) {
        const wobble = Math.sin(y * 0.3 + t * 2) * 1.6;
        ctx.fillRect(0, y + wobble, width, 2.4);
      }
      ctx.restore();

      // ---- Perspective grid ------------------------------------------
      const depth = height - horizon;
      ctx.strokeStyle = `rgba(94, 242, 255, ${(0.22 + b * 0.28) * g})`;
      ctx.lineWidth = 1;
      const scroll = (t * 0.1) % (1 / 16);
      for (let k = 0; k < 16; k += 1) {
        const p = ((k / 16 + scroll) % 1) ** 2.4;
        ctx.globalAlpha = Math.min(1, p * 2.2);
        const y = horizon + p * depth;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.4 * g;
      for (let k = -14; k <= 14; k += 1) {
        ctx.beginPath();
        ctx.moveTo(width / 2 + k * (width * 0.02), horizon);
        ctx.lineTo(width / 2 + k * (width * 0.32), height);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // ---- Traffic ----------------------------------------------------
      for (const car of cars) {
        if (!reduced.matches) {
          car.t += (car.speed * frame) / 1000;
          if (car.t > 1) car.t -= 1;
        }
        const p = car.t ** 2.6;
        const y = horizon + p * depth * 0.92;
        const x = width / 2 + car.lane * (width * 0.012 + p * width * 0.3);
        const size = Math.max(1, p * width * 0.006 + 1);
        ctx.globalAlpha = Math.min(1, p * 3) * (0.75 * g + 0.25);
        ctx.fillStyle = car.away
          ? `rgba(255, 70, 90, 0.9)`
          : `rgba(255, 238, 200, 0.95)`;
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = size * 4;
        ctx.beginPath();
        ctx.ellipse(x, y, size * 1.6, size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;

      // ---- Horizon haze ----------------------------------------------
      const hazeH = Math.max(60, height * 0.11);
      const haze = ctx.createLinearGradient(0, horizon - hazeH, 0, horizon + hazeH);
      haze.addColorStop(0, "rgba(255, 79, 216, 0)");
      haze.addColorStop(0.5, `rgba(255, 110, 190, ${(0.2 + b * 0.18) * g})`);
      haze.addColorStop(1, "rgba(255, 79, 216, 0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, horizon - hazeH, width, hazeH * 2);

      // ---- Film pass: vignette, scanlines, grain -----------------------
      if (vignette) {
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.globalAlpha = 0.16;
      ctx.fillStyle = "#000";
      for (let y = 0; y < height; y += 3) ctx.fillRect(0, y, width, 1);

      if (grainPattern) {
        ctx.globalAlpha = 0.035;
        ctx.globalCompositeOperation = "overlay";
        ctx.fillStyle = grainPattern;
        ctx.save();
        ctx.translate(
          Math.floor(Math.random() * 128) - 128,
          Math.floor(Math.random() * 128) - 128,
        );
        ctx.fillRect(0, 0, width + 128, height + 128);
        ctx.restore();
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.globalAlpha = 1;
    };

    // Nothing to draw while the tab is in the background.
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = 0;
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [variant]);

  return (
    <canvas ref={canvasRef} className="procedural-backdrop" aria-hidden="true" />
  );
}
