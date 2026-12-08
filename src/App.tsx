import { gsap } from "gsap";
import { type CSSProperties, type MutableRefObject, useEffect, useMemo, useRef, useState } from "react";
import { ChatForm } from "./components/ChatForm";
import { ClippedGallery } from "./components/ClippedGallery";
import { ProceduralBackdrop } from "./components/ProceduralBackdrop";
import { ProjectGrid } from "./components/ProjectGrid";
import { ParticleText } from "./components/ParticleText";
import { VisitCounter } from "./components/VisitCounter";
import { MixtapeDeck } from "./components/MixtapeDeck";
import { ROLES, SKILL_GROUPS, usageFor } from "./content/profile";
import { TRACKS, type PageId } from "./content/tracks";
import { useMixtape } from "./lib/useMixtape";

const timeline = [
  {
    year: "2018 - 2020",
    title: "Foundation years",
    detail:
      "The early chapter focused on building discipline, technical range, and the confidence to keep making things from scratch.",
  },
  {
    year: "2020 - 2024",
    title: "Undergraduate expansion",
    detail:
      "This was the period where projects multiplied, interests widened, and engineering stopped being just coursework and became identity.",
  },
  {
    year: "2024 - 2026",
    title: "CU Boulder, Master's in Data Science",
    detail:
      "Graduate work brought more depth: stronger analytical rigor, more product ambition, and a clearer sense of the kind of systems I want to build next.",
  },
];

/** A headline figure on the Signals grid. `value` is the number the
 *  count-up rolls to; an entry without one is a word, not a number, and
 *  is simply rendered as written. */
interface ProofPoint {
  metric: string;
  value?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  caption: string;
}

const proofPoints: ProofPoint[] = [
  {
    metric: "3.6 GPA",
    value: 3.6,
    decimals: 1,
    suffix: " GPA",
    caption: "Master's performance at the University of Colorado Boulder",
  },
  {
    metric: "9.43/10",
    value: 9.43,
    decimals: 2,
    suffix: "/10",
    caption: "Undergraduate GPA across the 2020 - 2024 engineering degree",
  },
  {
    // No count-up on this one: there is no number to roll to.
    metric: "HACKCU",
    caption: "Most recent hackathon win - the MongoDB track",
  },
  {
    metric: "2022",
    value: 2022,
    caption: "Publication year for Senseworth: A Tweet Classifier",
  },
];

const credentials = [
  "Google certifications earned across 2022 and 2023",
  "Cybersecurity Fundamentals Certificate from Zscaler",
  "Publication: Senseworth: A Tweet Classifier",
  "Activity spanning hackathons, cloud security, and service recognition",
];

const pages = TRACKS.map((track) => ({ id: track.id, label: track.side }));

const portfolioMenuItems = [
  {
    id: "story",
    title: "Story",
    subtitle: "Thane to Boulder to Los Angeles",
    description: "MS Data Science at CU Boulder, now building graphs at XTRIUM.",
    tag: "NARRATIVE",
    ctaLabel: "Enter story",
    baseAngle: 180,
    spinDuration: 18,
    spinDirection: 1,
    hue: 200,
    position: "18% center",
  },
  {
    id: "timeline",
    title: "Timeline",
    subtitle: "Seven roles since 2022",
    description: "AICTE internships, CU Boulder research, Goodie Bag, XTRIUM.",
    tag: "JOURNEY",
    ctaLabel: "View timeline",
    baseAngle: -90,
    spinDuration: 24,
    spinDirection: -1,
    hue: 0,
    position: "center center",
  },
  {
    id: "projects",
    title: "Projects",
    subtitle: "Eight projects, three that matter most",
    description: "Quantrisk, BriefBiz, BundleGraph, and five more.",
    tag: "WORK",
    ctaLabel: "See projects",
    baseAngle: 0,
    spinDuration: 15,
    spinDirection: 1,
    hue: 270,
    position: "74% center",
  },
  {
    id: "contact",
    title: "Contact",
    subtitle: "Résumé, email, LinkedIn, GitHub",
    description: "Open to data and AI engineering roles.",
    tag: "CONNECT",
    ctaLabel: "Get in touch",
    baseAngle: 90,
    spinDuration: 21,
    spinDirection: -1,
    hue: 320,
    position: "82% center",
  },
] as const;

const haloSets = {
  story: ["Thane", "Boulder", "Los Angeles", "Neo4j", "PyTorch", "FastAPI"],
  timeline: ["AICTE", "Palo Alto", "AWS", "CU Boulder", "Goodie Bag", "XTRIUM"],
  projects: ["Quantrisk", "BriefBiz", "BundleGraph", "CodeWeave", "CurveCraft", "Auralize"],
  contact: ["Résumé", "Email", "LinkedIn", "GitHub", "Los Angeles", "Open to work"],
} as const;

const signalNodes = [
  { x: 10, y: 62, size: "sm" },
  { x: 23, y: 28, size: "md" },
  { x: 37, y: 46, size: "sm" },
  { x: 51, y: 18, size: "lg" },
  { x: 66, y: 40, size: "md" },
  { x: 84, y: 24, size: "sm" },
  { x: 72, y: 72, size: "md" },
  { x: 42, y: 78, size: "sm" },
  { x: 18, y: 84, size: "sm" },
] as const;

const signalLinks = [
  { x1: 10, y1: 62, x2: 23, y2: 28 },
  { x1: 23, y1: 28, x2: 37, y2: 46 },
  { x1: 37, y1: 46, x2: 51, y2: 18 },
  { x1: 51, y1: 18, x2: 66, y2: 40 },
  { x1: 66, y1: 40, x2: 84, y2: 24 },
  { x1: 37, y1: 46, x2: 42, y2: 78 },
  { x1: 42, y1: 78, x2: 72, y2: 72 },
  { x1: 18, y1: 84, x2: 42, y2: 78 },
] as const;

const ORBIT_LOADER_CONFIG = {
  // 4.2s was a long hold for a second loading screen; the dial reads fine
  // at half that.
  duration: 2200,
} as const;

const ORBIT_LOADER_DURATION_MS = ORBIT_LOADER_CONFIG.duration;

function SectionHalo({
  words,
  className = "",
}: {
  words: readonly string[];
  className?: string;
}) {
  return (
    <div className={`section-halo ${className}`.trim()} aria-hidden="true">
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="section-halo-word"
          style={
            {
              "--halo-index": index,
              "--halo-count": words.length,
            } as CSSProperties
          }
        >
          {word}
        </span>
      ))}
    </div>
  );
}

function SignalField({ className = "" }: { className?: string }) {
  return (
    <div className={`signal-field ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="signal-field-svg">
        {signalLinks.map((link, index) => (
          <line
            key={`signal-link-${index}`}
            className="signal-link"
            x1={link.x1}
            y1={link.y1}
            x2={link.x2}
            y2={link.y2}
          />
        ))}
        {signalNodes.map((node, index) => (
          <circle
            key={`signal-node-${index}`}
            className={`signal-node signal-node--${node.size}`}
            cx={node.x}
            cy={node.y}
            r={node.size === "lg" ? 1.7 : node.size === "md" ? 1.25 : 0.95}
          />
        ))}
      </svg>
      <span className="signal-pulse signal-pulse--one" />
      <span className="signal-pulse signal-pulse--two" />
    </div>
  );
}

/**
 * The backdrop is chosen per screen, because the two screens want different
 * things from it.
 *   intro - the landing screen. A looping pixel-lofi city, which can carry
 *           detail the drawn one cannot because nothing has to read over it
 *           except the name.
 *   story - a night city loop. It sits behind body text all the way down, so
 *           the CSS holds it at low opacity and blurs it; the footage is
 *           only ever atmosphere there, never something to read.
 * ?bg=procedural swaps both for the drawn canvas backdrop, which needs no
 * asset and is the fallback if the footage ever has to come out.
 */
const BACKGROUNDS = {
  intro: { kind: "video", base: "/video/hero-loop" },
  story: { kind: "video", base: "/video/story-loop" },
} as const;

type BackdropName = keyof typeof BACKGROUNDS;

/** Guided scroll pace. 0.06 px/ms is ~60px a second: slow enough to read,
 *  fast enough that the page visibly moves the moment you press play. */
const AUTO_SCROLL_PX_PER_MS = 0.06;
/** Ignore frame gaps longer than this, so a backgrounded tab cannot lurch. */
const MAX_AUTO_SCROLL_FRAME_MS = 50;

/**
 * The pointer is a Windows cursor theme, unpacked into sprite sheets by
 * scripts/optimize-assets.mjs. No browser animates a CSS cursor, so the site
 * draws the frames itself; public/cursor/cursors.json carries each sheet's
 * frame count, hotspot and per-frame timings.
 */
interface CursorSheet {
  src: string;
  cell: number;
  frames: number;
  hotX: number;
  hotY: number;
  durations: number[];
}

/** Rendered size of the pointer, in CSS pixels. */
const CURSOR_SIZE = 44;
/** How far the pointer-follow lean on display text goes, in degrees. */
const TILT_MAX_DEG = 7;
/** Distance from an element's centre at which that lean reaches nothing. */
const TILT_FALLOFF_PX = 520;
/** How long the click ripple takes to open out and fade. */
const RIPPLE_MS = 500;
/** Fade-out before a chapter swap. Matches .story-shell's transition. */
const PAGE_SWAP_MS = 240;

const CURSOR_FOR = {
  default: "normal-select",
  hover: "link-select",
  trace: "link-select",
  drag: "precision-select",
} as const;

/** The ?bg= override, or null when each screen keeps its own choice. */
function backgroundOverride(): "video" | "procedural" | null {
  if (typeof window === "undefined") return null;
  const value = new URLSearchParams(window.location.search).get("bg");
  return value === "procedural" || value === "video" ? value : null;
}

/** A looping background. Falls back to the poster frame when the visitor has
 *  asked for reduced motion, or when the browser cannot play either source. */
function BackgroundLoop({ base, active }: { base: string; active: boolean }) {
  const [stills, setStills] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setStills(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  // The hidden backdrop is only faded to opacity 0, so without this it keeps
  // decoding 30fps of video behind whatever you are actually reading.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active) void video.play().catch(() => undefined);
    else video.pause();
  }, [active, stills]);

  if (stills) {
    return <img src={`${base}.webp`} alt="" aria-hidden="true" />;
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster={`${base}.webp`}
      aria-hidden="true"
      onError={() => setStills(true)}
    >
      <source src={`${base}.webm`} type="video/webm" />
      <source src={`${base}.mp4`} type="video/mp4" />
    </video>
  );
}

/** One screen's backdrop: whatever BACKGROUNDS says, unless ?bg= overrides
 *  it. A screen forced to "video" with no footage of its own borrows the
 *  hero loop, since the override exists only for side-by-side comparison. */
function Backdrop({
  name,
  override,
  active,
}: {
  name: BackdropName;
  override: "video" | "procedural" | null;
  active: boolean;
}) {
  const entry = BACKGROUNDS[name];
  if ((override ?? entry.kind) === "procedural") {
    return <ProceduralBackdrop variant={name} />;
  }
  return (
    <BackgroundLoop
      base={"base" in entry ? entry.base : BACKGROUNDS.intro.base}
      active={active}
    />
  );
}

function formatCount(
  value: number,
  decimals = 0,
  prefix = "",
  suffix = "",
) {
  return `${prefix}${value.toFixed(decimals)}${suffix}`;
}



function PortfolioMenuGallery({
  items,
  activeIndex,
  onSelect,
  onEnter,
  trackRef,
}: {
  items: typeof portfolioMenuItems;
  activeIndex: number;
  onSelect: (index: number) => void;
  onEnter: () => void;
  trackRef: MutableRefObject<HTMLDivElement | null>;
}) {
  const gapAngle = 360 / items.length;
  const rotationRef = useRef(0);
  const targetRotRef = useRef(0);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartRot = useRef(0);
  const velocityRef = useRef(0);
  const lastDragX = useRef(0);
  const lastDragTime = useRef(0);
  const rafRef = useRef<number>(0);
  const isSnapping = useRef(false);
  const activeRef = useRef(activeIndex);
  const prevActiveRef = useRef(activeIndex);
  const boxShadowTimeoutRef = useRef(0);
  const snapClassTimeoutRef = useRef(0);
  const tiltRafRef = useRef(0);
  const tiltRef = useRef({ x: 0, y: 0, lerpX: 0, lerpY: 0 });

  useEffect(() => {
    const initial = -activeIndex * gapAngle;
    rotationRef.current = initial;
    targetRotRef.current = initial;
    activeRef.current = activeIndex;
    prevActiveRef.current = activeIndex;
  }, [activeIndex, gapAngle]);

  useEffect(() => {
    if (isDragging.current) return;
    const nextRotation = -activeIndex * gapAngle;
    targetRotRef.current = nextRotation;
    if (Math.abs(rotationRef.current - nextRotation) < 0.01) {
      rotationRef.current = nextRotation;
    }
  }, [activeIndex, gapAngle]);

  useEffect(() => {
    const FRICTION = 0.92;
    const SNAP_THRESHOLD = 0.15;
    const LERP_SPEED = 0.12;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const normalize = (value: number) => ((value % 360) + 360) % 360;

    const getNearestIndex = (rot: number) =>
      Math.round(normalize(-rot) / gapAngle) % items.length;

    const getSnapAngle = (rot: number) => -getNearestIndex(rot) * gapAngle;

    const tick = () => {
      if (!isDragging.current) {
        if (Math.abs(velocityRef.current) > SNAP_THRESHOLD) {
          targetRotRef.current += velocityRef.current;
          velocityRef.current *= FRICTION;
        } else if (!isSnapping.current && Math.abs(velocityRef.current) > 0) {
          velocityRef.current = 0;
          isSnapping.current = true;
          targetRotRef.current = getSnapAngle(targetRotRef.current);
        }
      }

      rotationRef.current = lerp(
        rotationRef.current,
        targetRotRef.current,
        isDragging.current ? 0.85 : LERP_SPEED,
      );

      if (
        isSnapping.current &&
        Math.abs(rotationRef.current - targetRotRef.current) < 0.05
      ) {
        rotationRef.current = targetRotRef.current;
        isSnapping.current = false;
      }

      const nextActive = getNearestIndex(rotationRef.current);
      if (nextActive !== activeRef.current) {
        activeRef.current = nextActive;
        onSelect(nextActive);
        if (nextActive !== prevActiveRef.current) {
          prevActiveRef.current = nextActive;
          const cards =
            trackRef.current?.querySelectorAll<HTMLElement>(".menu-gallery-card");
          const activeEl = cards?.[nextActive];
          if (activeEl) {
            activeEl.classList.remove("snap-pulse");
            void activeEl.offsetWidth;
            activeEl.classList.add("snap-pulse");
            activeEl.style.boxShadow = `
              0 30px 80px rgba(0,0,0,0.65),
              0 0 0 1px rgba(200,169,110,0.9),
              0 0 40px rgba(200,169,110,0.35)
            `;
            window.clearTimeout(boxShadowTimeoutRef.current);
            boxShadowTimeoutRef.current = window.setTimeout(() => {
              activeEl.style.boxShadow = "";
            }, 350);
            window.clearTimeout(snapClassTimeoutRef.current);
            snapClassTimeoutRef.current = window.setTimeout(() => {
              activeEl.classList.remove("snap-pulse");
            }, 600);
          }
        }
      }

      const track = trackRef.current;
      if (track) {
        const cards = track.querySelectorAll<HTMLElement>(".menu-gallery-card");
        cards.forEach((card, index) => {
          const angle = normalize(rotationRef.current + index * gapAngle);
          const rad = (angle * Math.PI) / 180;
          const spreadX = 310;
          const spreadY = 46;
          const depth = 170;
          const x = Math.sin(rad) * spreadX;
          const y = Math.cos(rad) * spreadY - 26;
          const z = Math.cos(rad) * depth;
          const normalizedZ = (z + depth) / (depth * 2);
          const scale = 0.72 + normalizedZ * 0.4;
          const opacity = 0.55 + normalizedZ * 0.45;
          const rotateY = -Math.sin(rad) * 22;
          const zIndex = Math.round(normalizedZ * 10);
          const isActive = index === nextActive;
          const tiltX = isActive ? parseFloat(card.dataset.tiltX ?? "0") : 0;
          const tiltY = isActive ? parseFloat(card.dataset.tiltY ?? "0") : 0;
          const tiltStr = isActive
            ? `rotateX(${tiltX}deg) rotateY(${rotateY + tiltY}deg)`
            : `rotateY(${rotateY}deg)`;

          card.style.transform =
            `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) ` +
            `${tiltStr} scale(${scale})`;
          card.style.opacity = String(opacity);
          card.style.zIndex = String(zIndex);
          card.classList.toggle("is-active", isActive);
        });
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafRef.current);
      window.clearTimeout(boxShadowTimeoutRef.current);
      window.clearTimeout(snapClassTimeoutRef.current);
    };
  }, [gapAngle, items.length, onSelect, trackRef]);

  useEffect(() => {
    if (window.innerWidth <= 600) return;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const handleMouseMove = (event: MouseEvent) => {
      const activeEl = trackRef.current?.querySelector<HTMLElement>(
        ".menu-gallery-card.is-active",
      );
      if (!activeEl) return;

      const rect = activeEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      tiltRef.current.x = ((event.clientY - cy) / (rect.height / 2)) * -6;
      tiltRef.current.y = ((event.clientX - cx) / (rect.width / 2)) * 8;
    };

    const animateTilt = () => {
      tiltRef.current.lerpX = lerp(tiltRef.current.lerpX, tiltRef.current.x, 0.08);
      tiltRef.current.lerpY = lerp(tiltRef.current.lerpY, tiltRef.current.y, 0.08);
      const activeEl = trackRef.current?.querySelector<HTMLElement>(
        ".menu-gallery-card.is-active",
      );
      if (activeEl && !isDragging.current) {
        activeEl.dataset.tiltX = String(tiltRef.current.lerpX);
        activeEl.dataset.tiltY = String(tiltRef.current.lerpY);
      }
      tiltRafRef.current = window.requestAnimationFrame(animateTilt);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    tiltRafRef.current = window.requestAnimationFrame(animateTilt);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.cancelAnimationFrame(tiltRafRef.current);
    };
  }, [trackRef]);

  useEffect(() => {
    if (window.innerWidth <= 600) return;

    const handleWheel = (event: WheelEvent) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (!inView) return;

      event.preventDefault();
      velocityRef.current += event.deltaY * 0.18 * 0.01;
      velocityRef.current = Math.max(Math.min(velocityRef.current, 8), -8);
      isSnapping.current = false;
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [trackRef]);

  const handleDragStart = (clientX: number) => {
    isDragging.current = true;
    isSnapping.current = false;
    dragStartX.current = clientX;
    dragStartRot.current = targetRotRef.current;
    lastDragX.current = clientX;
    lastDragTime.current = performance.now();
    velocityRef.current = 0;
  };

  const handleDragMove = (clientX: number) => {
    if (!isDragging.current) return;

    const now = performance.now();
    const dt = now - lastDragTime.current;
    const delta = clientX - dragStartX.current;
    const sensitivity = 0.32;
    targetRotRef.current = dragStartRot.current + delta * sensitivity;

    if (dt > 0) {
      const instantVelocity = (clientX - lastDragX.current) * sensitivity;
      velocityRef.current = velocityRef.current * 0.6 + instantVelocity * 0.4;
    }

    lastDragX.current = clientX;
    lastDragTime.current = now;
  };

  const handleDragEnd = () => {
    isDragging.current = false;
  };

  const moveBy = (step: number) => {
    const nextIndex = (activeRef.current + step + items.length) % items.length;
    velocityRef.current = 0;
    isSnapping.current = true;
    targetRotRef.current = -nextIndex * gapAngle;
    onSelect(nextIndex);
  };

  return (
    <div className="menu-gallery-shell">
      <div className="menu-gallery-glow" aria-hidden="true" />
      <button
        type="button"
        className="menu-gallery-arrow menu-gallery-arrow--prev"
        onClick={() => moveBy(-1)}
        aria-label="Previous card"
        data-cursor="hover"
      >
        <span aria-hidden="true">←</span>
      </button>
      <button
        type="button"
        className="menu-gallery-arrow menu-gallery-arrow--next"
        onClick={() => moveBy(1)}
        aria-label="Next card"
        data-cursor="hover"
      >
        <span aria-hidden="true">→</span>
      </button>
      <div
        ref={trackRef}
        className="menu-gallery-track"
        onMouseDown={(event) => {
          event.preventDefault();
          handleDragStart(event.clientX);
        }}
        onMouseMove={(event) => handleDragMove(event.clientX)}
        onMouseUp={handleDragEnd}
        onMouseLeave={() => {
          if (isDragging.current) handleDragEnd();
        }}
        onTouchStart={(event) => handleDragStart(event.touches[0].clientX)}
        onTouchMove={(event) => handleDragMove(event.touches[0].clientX)}
        onTouchEnd={handleDragEnd}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
            event.preventDefault();
            moveBy(-1);
          }
          if (event.key === "ArrowRight" || event.key === "ArrowDown") {
            event.preventDefault();
            moveBy(1);
          }
          if (event.key === "Enter") {
            event.preventDefault();
            onEnter();
          }
        }}
        tabIndex={0}
        role="listbox"
        aria-label="Portfolio navigation gallery"
      >
        <div className="menu-gallery-orbit" aria-hidden="true" />
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="menu-gallery-card"
            data-cursor="hover"
            aria-selected={activeIndex === index}
            onClick={() => {
              if (index !== activeIndex) {
                const delta = index - activeIndex;
                let steps = delta;
                if (Math.abs(delta) > items.length / 2) {
                  steps = delta > 0 ? delta - items.length : delta + items.length;
                }
                targetRotRef.current -= steps * gapAngle;
                velocityRef.current = 0;
                isSnapping.current = false;
              }
            }}
            style={{ cursor: index !== activeIndex ? "pointer" : "default" }}
          >
            <span
              className="menu-gallery-card-bg"
              style={
                {
                  // The backdrop's own poster frame, tinted with the item's
                  // hue and cropped to a different part of the skyline per
                  // item (see `position`), so the tiles carry the same city
                  // as the screen behind them without being see-through.
                  // They cannot be see-through: the carousel parks its far
                  // card directly behind the front one, so any transparency
                  // shows that card's outline and title inside this one.
                  "--menu-gallery-artwork": `radial-gradient(circle at 30% 20%, hsl(${item.hue} 85% 62% / 0.34), transparent 58%), linear-gradient(145deg, hsl(${item.hue} 72% 24% / 0.52), hsl(240 45% 4% / 0.74) 78%), url("/video/story-loop.webp")`,
                  "--menu-gallery-position": item.position,
                  "--menu-gallery-filter": "saturate(1.05) contrast(1.02) brightness(0.92)",
                } as CSSProperties
              }
            />
            <span className="menu-gallery-card-overlay" />
            <span className="menu-gallery-card-content">
              <span className="menu-gallery-card-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              {activeIndex !== index ? (
                <span className="menu-gallery-card-title">{item.title}</span>
              ) : null}
            </span>
            <span className="menu-gallery-card-shimmer" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [scrollY, setScrollY] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(1);
  const [viewportHeight, setViewportHeight] = useState(1);
  const [storyActive, setStoryActive] = useState(false);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(false);
  /** Set when the guided tour moves itself to the next chapter, so the
   *  reset on activePage can tell that apart from the reader navigating
   *  away - which should still stop the tour. */
  const tourAdvancedRef = useRef(false);
  const [activePage, setActivePage] = useState<PageId>("story");
  const [isLoaded, setIsLoaded] = useState(false);
  const [orbitLoading, setOrbitLoading] = useState(false);
  const [orbitDone, setOrbitDone] = useState(false);
  const [bgOverride] = useState(backgroundOverride);
  const [revealReady, setRevealReady] = useState(false);
  /** Set while a chapter is fading out, before the swap. */
  const [pageSwapping, setPageSwapping] = useState(false);
  const pageSwapRef = useRef<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuFocusIndex, setMenuFocusIndex] = useState(0);
  const [menuSelectedIndex, setMenuSelectedIndex] = useState(0);
  const [menuInfoVisible, setMenuInfoVisible] = useState(true);
  // The cursor keeps no React state: it used to call setCursorState on every
  // mousemove, which re-rendered this whole component several hundred times a
  // second. Everything below is driven straight through refs instead.
  const cursorWrapRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const cursorRippleRef = useRef<HTMLDivElement>(null);
  const sheetsRef = useRef<Record<string, CursorSheet> | null>(null);
  /** True while a loading screen owns the view, so the pointer goes busy. */
  const busyRef = useRef(false);
  const cursorRafRef = useRef<number>(0);
  const vinylRotationRef = useRef(0);
  const spinSpeedRef = useRef(0);
  const vinylRafRef = useRef<number>(0);
  const vinylDiscRef = useRef<HTMLDivElement>(null);
  const vinylPlayerRef = useRef<HTMLDivElement>(null);
  const orbitSceneRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const orbitRafRef = useRef<number>(0);
  const orbitExitRef = useRef<(() => void) | null>(null);
  const menuMotionRef = useRef<HTMLDivElement>(null);
  const menuDetailsRef = useRef<HTMLDivElement>(null);
  const menuSelectorRef = useRef<HTMLDivElement>(null);
  const menuTrackRef = useRef<HTMLDivElement>(null);
  const menuInfoTimeoutRef = useRef(0);

  const pageIndex = useMemo(
    () => pages.findIndex((page) => page.id === activePage),
    [activePage],
  );

  const mixtape = useMixtape();
  const audioPlaying = mixtape.playing;

  const menuActiveItem =
    portfolioMenuItems[menuSelectedIndex] ?? portfolioMenuItems[0];

  const vinylWaveBars = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const envelope = Math.sin((i / 36) * Math.PI);
        const detail =
          0.4 + Math.abs(Math.sin(i * 1.3)) * 0.4 + Math.abs(Math.sin(i * 2.7)) * 0.2;
        const maxHeight = 4 + envelope * detail * 18;

        return {
          key: i,
          delay: `${i * 0.035}s`,
          max: `${maxHeight}px`,
          min: `${Math.max(2, maxHeight * 0.15)}px`,
        };
      }),
    [],
  );

  const animateToMenuIndex = (nextIndex: number) => {
    const finalIndex = Math.max(0, Math.min(portfolioMenuItems.length - 1, nextIndex));
    setMenuSelectedIndex(finalIndex);
    setMenuFocusIndex(finalIndex);
  };

  const handleMenuEnter = () => {
    const nextItem = portfolioMenuItems[menuSelectedIndex];
    if (!nextItem) return;

    navigateToPage(nextItem.id as PageId);
    closePortfolioMenu();
  };

  const openPortfolioMenu = () => {
    if (menuOpen) return;
    setMenuSelectedIndex(pageIndex);
    setMenuFocusIndex(pageIndex);
    setMenuOpen(true);
  };

  const closePortfolioMenu = () => {
    if (!menuOpen) return;
    const motion = menuMotionRef.current;
    const details = menuDetailsRef.current;
    const rail = menuSelectorRef.current;
    const cards = menuTrackRef.current?.querySelectorAll(".menu-gallery-card");

    if (!motion || !details || !rail) {
      setMenuOpen(false);
      return;
    }

    const timeline = gsap.timeline({
      onComplete: () => {
        setMenuOpen(false);
      },
    });

    timeline.to(details, {
      opacity: 0,
      x: -40,
      duration: 0.3,
      ease: "power2.in",
    });

    timeline.to(
      cards ?? [],
      {
        opacity: 0,
        y: 20,
        scale: 0.92,
        duration: 0.3,
        stagger: 0.03,
        ease: "power3.in",
      },
      0,
    );

    timeline.to(
      rail,
      {
        opacity: 0,
        x: 60,
        duration: 0.3,
        ease: "power2.in",
      },
      0,
    );

    timeline.to(
      ".portfolio-nav-overlay-backdrop",
      {
        opacity: 0,
        duration: 0.3,
        ease: "power2.in",
      },
      0,
    );
  };

  useEffect(() => {
    const loaderTimer = window.setTimeout(() => {
      setIsLoaded(true);
    }, 1100);

    const revealTimer = window.setTimeout(() => {
      setRevealReady(true);
    }, 1550);

    return () => {
      window.clearTimeout(loaderTimer);
      window.clearTimeout(revealTimer);
    };
  }, []);

  useEffect(() => {
    const updateViewport = () => {
      setViewportWidth(window.innerWidth || 1);
      setViewportHeight(window.innerHeight || 1);
    };

    const updateScroll = () => {
      setScrollY(window.scrollY);
    };

    updateViewport();
    updateScroll();

    window.addEventListener("resize", updateViewport);
    window.addEventListener("scroll", updateScroll, { passive: true });

    return () => {
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("scroll", updateScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow =
      storyActive && !orbitLoading ? "" : "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [storyActive, orbitLoading]);

  const [cursorReady, setCursorReady] = useState(false);

  // Read by the cursor loop, which owns no React state of its own.
  useEffect(() => {
    busyRef.current = !isLoaded || orbitLoading;
  }, [isLoaded, orbitLoading]);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const wrap = cursorWrapRef.current;
    const dot = cursorRef.current;
    const ring = cursorRingRef.current;
    const ripple = cursorRippleRef.current;
    if (!wrap || !dot || !ring || !ripple) return;

    setCursorReady(true);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const HOVER_SELECTOR =
      'a, button, [data-cursor="hover"], .gallery-cta, .vinyl-play-btn, .orbit-skip';
    /** Past this size the ring stops tracing the element and just opens up;
     *  a rectangle drawn round a whole card reads as a glitch, not a cursor. */
    const TRACE_MAX_W = 320;
    const TRACE_MAX_H = 150;
    const RING_PAD = 8;

    type State = "default" | "hover" | "trace" | "drag";

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let dotX = pointerX;
    let dotY = pointerY;
    let ringX = pointerX;
    let ringY = pointerY;
    let state: State = "default";

    /** Sprite playback: which sheet is mounted, and where in its own clock. */
    let shownSheet = "";
    let frame = 0;
    let frameAge = 0;
    let lastFrameAt = 0;
    /** Press state and the click ripple's own clock. Both the squash and the
     *  ripple are drawn from here rather than from CSS, because a `scale`
     *  property or a scaling keyframe composes *outside* the `transform`
     *  this loop writes, which scales the position along with the artwork
     *  and throws both off the pointer. */
    let pressed = false;
    let rippleStart = -Infinity;
    /** The element the ring is tracing, if any. Re-measured once a frame -
     *  one rect, not a rect per interactive element as the old loop did. */
    let traced: Element | null = null;
    let ringW = 34;
    let ringH = 34;
    let ringR = 999;

    const setState = (next: State) => {
      if (next === state) return;
      wrap.classList.remove(`is-${state}`);
      state = next;
      wrap.classList.add(`is-${state}`);
    };

    const pickTarget = (target: EventTarget | null) => {
      const el =
        target instanceof Element ? target.closest(HOVER_SELECTOR) : null;

      if (!el) {
        traced = null;
        setState(
          target instanceof Element && target.closest(".gallery-track")
            ? "drag"
            : "default",
        );
        return;
      }

      const rect = el.getBoundingClientRect();
      if (rect.width <= TRACE_MAX_W && rect.height <= TRACE_MAX_H) {
        traced = el;
        setState("trace");
      } else {
        traced = null;
        setState("hover");
      }
    };

    const onMove = (event: MouseEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!wrap.classList.contains("is-live")) wrap.classList.add("is-live");
      pickTarget(event.target);
    };

    const onDown = () => {
      wrap.classList.add("is-down");
      pressed = true;
      // Restarting is just moving the clock back, so a rapid second click
      // needs no class juggling and no forced reflow.
      rippleStart = performance.now();
    };

    const onUp = (event: MouseEvent) => {
      wrap.classList.remove("is-down");
      pressed = false;
      pickTarget(event.target);
    };

    const onLeave = () => wrap.classList.remove("is-live");
    const onEnter = () => wrap.classList.add("is-live");

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const tick = (now: number) => {
      cursorRafRef.current = requestAnimationFrame(tick);

      // Clamped, so a tab that was in the background does not fast-forward
      // the whole animation the moment it comes back.
      const frameMs = lastFrameAt ? Math.min(now - lastFrameAt, 120) : 16;
      lastFrameAt = now;

      let dotTargetX = pointerX;
      let dotTargetY = pointerY;
      let ringTargetX = pointerX;
      let ringTargetY = pointerY;
      let nextW = 34;
      let nextH = 34;
      let nextR = 999;

      if (traced) {
        // The element can move under the pointer while it is hovered, so the
        // box is re-read each frame. One rect per frame is affordable.
        const rect = traced.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) {
          traced = null;
          setState("default");
        } else {
          ringTargetX = rect.left + rect.width / 2;
          ringTargetY = rect.top + rect.height / 2;
          nextW = rect.width + RING_PAD * 2;
          nextH = rect.height + RING_PAD * 2;
          nextR =
            parseFloat(getComputedStyle(traced).borderRadius) + RING_PAD || 999;
          // The dot is drawn toward the button's centre but never all the way,
          // so it still reads as following the hand.
          dotTargetX = lerp(pointerX, ringTargetX, 0.35);
          dotTargetY = lerp(pointerY, ringTargetY, 0.35);
        }
      } else if (state === "hover") {
        nextW = 56;
        nextH = 56;
      } else if (state === "drag") {
        nextW = 0;
        nextH = 0;
      }

      if (reduced.matches) {
        dotX = dotTargetX;
        dotY = dotTargetY;
        ringX = ringTargetX;
        ringY = ringTargetY;
      } else {
        dotX = lerp(dotX, dotTargetX, 0.35);
        dotY = lerp(dotY, dotTargetY, 0.35);
        ringX = lerp(ringX, ringTargetX, 0.18);
        ringY = lerp(ringY, ringTargetY, 0.18);
      }

      // Only touch the box when it actually changes: these are the properties
      // that cost layout, and they are transitioned in CSS anyway.
      if (nextW !== ringW || nextH !== ringH || nextR !== ringR) {
        ringW = nextW;
        ringH = nextH;
        ringR = nextR;
        ring.style.width = `${ringW}px`;
        ring.style.height = `${ringH}px`;
        ring.style.borderRadius = `${ringR}px`;
      }

      // --- Sprite: pick the cursor, then step its own frame clock ---------
      const sheets = sheetsRef.current;
      const wanted = busyRef.current ? "working-in-background" : CURSOR_FOR[state];
      const sheet = sheets?.[wanted];

      if (sheet) {
        if (wanted !== shownSheet) {
          shownSheet = wanted;
          frame = 0;
          frameAge = 0;
          dot.style.backgroundImage = `url("${sheet.src}")`;
          dot.style.backgroundSize = `${CURSOR_SIZE * sheet.frames}px ${CURSOR_SIZE}px`;
          dot.style.backgroundPosition = "0px 0px";
          dot.classList.add("has-sprite");
        }

        // These cursors carry a per-frame rate, not one global speed: the
        // idle pose holds for 2.2s and then blinks over a few 83ms frames.
        if (sheet.frames > 1 && !reduced.matches) {
          frameAge += frameMs;
          let guard = 0;
          while (frameAge >= (sheet.durations[frame] || 100) && guard < 60) {
            frameAge -= sheet.durations[frame] || 100;
            frame = (frame + 1) % sheet.frames;
            guard += 1;
          }
          dot.style.backgroundPosition = `${-frame * CURSOR_SIZE}px 0px`;
        }
      }

      // The sprite is placed by its hotspot, so the tip of the pointer lands
      // where the pointer actually is rather than at the image's centre.
      const hotX = (sheet?.hotX ?? 0) * CURSOR_SIZE;
      const hotY = (sheet?.hotY ?? 0) * CURSOR_SIZE;
      // The press squash pivots on the hotspot too. Around the default
      // centre it would walk the tip across the artwork as it shrank.
      dot.style.transformOrigin = `${hotX}px ${hotY}px`;
      // Unconditional, as it was in CSS: an instant squash on press is an
      // affordance rather than decorative motion.
      const squash = pressed ? " scale(0.86)" : "";
      dot.style.transform =
        `translate3d(${dotX - hotX}px, ${dotY - hotY}px, 0)${squash}`;

      // The ring still centres on itself, because it resizes to trace things.
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

      // The ripple: 500ms of expo-out, scaled and faded from here so the
      // scale stays inside the same transform as the position.
      const rippleAge = now - rippleStart;
      if (rippleAge >= 0 && rippleAge <= RIPPLE_MS && !reduced.matches) {
        const t = rippleAge / RIPPLE_MS;
        const eased = 1 - Math.pow(2, -10 * t);
        ripple.style.opacity = `${0.75 * (1 - eased)}`;
        ripple.style.transform =
          `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)` +
          ` scale(${0.4 + eased * 3})`;
      } else if (ripple.style.opacity !== "0") {
        ripple.style.opacity = "0";
      }
    };

    // Load the sheet manifest, then warm every image so the first hover does
    // not show a gap while the browser fetches it.
    let alive = true;
    void fetch("/cursor/cursors.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Record<string, CursorSheet> | null) => {
        if (!alive || !data) return;
        sheetsRef.current = data;
        for (const sheet of Object.values(data)) {
          const img = new Image();
          img.src = sheet.src;
        }
      })
      .catch(() => undefined);

    wrap.classList.add("is-default");
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    cursorRafRef.current = requestAnimationFrame(tick);

    return () => {
      alive = false;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      cancelAnimationFrame(cursorRafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!orbitLoading) return;
    if (!orbitSceneRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      setOrbitLoading(false);
      setOrbitDone(false);
      setStoryActive(true);
      setActivePage("story");
      window.dispatchEvent(new CustomEvent("preloaderDone"));
      return;
    }

    let exitStarted = false;
    let counterFrame = 0;
    let exitTimeline: gsap.core.Timeline | null = null;

    const finishOrbitLoader = () => {
      setOrbitLoading(false);
      setOrbitDone(false);
      setStoryActive(true);
      setActivePage("story");
      window.dispatchEvent(new CustomEvent("preloaderDone"));
      // The chapter is still faded out here, so the reset is invisible.
      // It used to be a smooth scroll 220ms later, which raced the
      // chapter's own fade-in and read as the page sliding under itself.
      window.scrollTo({ top: 0, behavior: "instant" });
    };

    const runOrbitExit = () => {
      if (exitStarted || !orbitSceneRef.current) return;
      exitStarted = true;
      cancelAnimationFrame(counterFrame);

      exitTimeline = gsap.timeline({
        defaults: { ease: "power3.inOut" },
        onComplete: finishOrbitLoader,
      });

      exitTimeline
        .to(
          ".orbit-rig",
          {
            opacity: 0,
            scale: 0.9,
            duration: 0.34,
          },
          0,
        )
        .to(
          ".orbit-text, .orbit-skip",
          {
            opacity: 0,
            duration: 0.28,
          },
          0.12,
        )
        .to(
          ".orbit-ambient",
          {
            opacity: 0,
            scale: 1.12,
            duration: 0.36,
          },
          0.18,
        )
        .to(
          ".orbit-loader-scene",
          {
            opacity: 0,
            duration: 0.4,
          },
          0.42,
        );
    };

    orbitExitRef.current = runOrbitExit;

    const ctx = gsap.context(() => {
      gsap.to(".orbit-ambient", {
        scale: 1.08,
        opacity: 1,
        duration: 2.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });

      gsap.fromTo(
        ".orbit-progress-fill",
        { scaleX: 0, opacity: 0.2 },
        {
          scaleX: 1,
          opacity: 1,
          transformOrigin: "left center",
          duration: ORBIT_LOADER_DURATION_MS / 1000,
          ease: "power1.inOut",
        },
      );
    }, orbitSceneRef);

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const counterEl = orbitSceneRef.current.querySelector<HTMLElement>(
      ".orbit-counter-value",
    );
    const dialEl = orbitSceneRef.current.querySelector<SVGCircleElement>(
      ".orbit-dial-fill",
    );
    const startTime = performance.now();

    const animateCounter = (now: number) => {
      const progress = Math.min(
        (now - startTime) / ORBIT_LOADER_DURATION_MS,
        1,
      );
      const eased = easeInOutCubic(progress);
      const value = Math.round(eased * 100);

      if (counterEl) {
        counterEl.textContent = String(value);
      }
      // pathLength is 1, so the dash offset is the remaining fraction.
      if (dialEl) {
        dialEl.style.strokeDashoffset = String(1 - eased);
      }

      if (progress < 1) {
        counterFrame = window.requestAnimationFrame(animateCounter);
      } else {
        runOrbitExit();
      }
    };

    counterFrame = window.requestAnimationFrame(animateCounter);

    return () => {
      orbitExitRef.current = null;
      cancelAnimationFrame(counterFrame);
      exitTimeline?.kill();
      ctx.revert();
    };
    // Deliberately not depending on audio state: anything that changes mid-run
    // restarts the 4.2s loader from zero.
  }, [orbitLoading]);

  useEffect(() => {
    if (!storyActive || !autoScrollEnabled) {
      return;
    }

    let animationFrame = 0;
    let lastTime = 0;
    // The scroll target is kept here as a float. Reading window.scrollY back
    // every frame rounded the sub-pixel step straight off again, so the page
    // gained a pixel every few seconds instead of scrolling.
    let target = window.scrollY;

    // The button sits at the very bottom of a chapter, so by the time it is
    // on screen the page is already scrolled to the end and the tour has no
    // room left: it hit its stop condition on the first frame and switched
    // itself straight back off. Pressing play from the end means "run it
    // again", so rewind to the top and start there.
    const headroom =
      document.documentElement.scrollHeight - window.innerHeight - target;
    if (headroom <= 4) {
      target = 0;
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    /** How long a chapter gets to lay itself out before an unscrollable
     *  page is taken at face value. */
    let settleDeadline = 0;

    const stopAutoScroll = (event: Event) => {
      // The pause button lives in .inline-actions and its own mousedown used
      // to switch the tour off a tick before the click switched it back on.
      const origin = event.target;
      if (
        origin instanceof Element &&
        origin.closest(".inline-actions, .page-nav, .deck")
      ) {
        return;
      }
      setAutoScrollEnabled(false);
    };

    /** The chapter the tour has asked for but not yet landed on. */
    let pendingNext: PageId | null = null;

    const step = (time: number) => {
      if (!lastTime) {
        lastTime = time;
        settleDeadline = time + 600;
      }

      // Waiting on a chapter swap the tour asked for: hold at the top and
      // keep asking until one lands, rather than scrolling the chapter on
      // its way out. navigateToPage is a no-op while a swap is pending, so
      // retrying is free and covers a first call that came too early. The
      // loop has to stay alive through this - it only re-arms on an
      // activePage change, so bailing out would strand the tour switched
      // on but not running.
      if (pendingNext) {
        window.scrollTo({ top: 0, behavior: "instant" });
        tourAdvancedRef.current = true;
        navigateToPage(pendingNext);
        animationFrame = window.requestAnimationFrame(step);
        return;
      }

      // A tab that was backgrounded returns one enormous delta; without the
      // clamp the tour would leap hundreds of pixels on the first frame back.
      const delta = Math.min(time - lastTime, MAX_AUTO_SCROLL_FRAME_MS);
      lastTime = time;

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      // A chapter that has only just swapped in may not be laid out yet,
      // which reads the same as having nothing to scroll. Give it a moment
      // before believing that, or the tour skips straight back out of a
      // chapter it has only just entered.
      if (maxScroll <= 0 && time < settleDeadline) {
        animationFrame = window.requestAnimationFrame(step);
        return;
      }

      target = Math.min(target + delta * AUTO_SCROLL_PX_PER_MS, maxScroll);

      // "instant", not "auto". ScrollBehavior "auto" defers to the CSS
      // scroll-behavior, which is smooth here, so every frame kicked off a
      // fresh animation that the next frame cancelled: the page never moved.
      window.scrollTo({ top: target, behavior: "instant" });

      if (target >= maxScroll) {
        // Carry the tour into the next chapter rather than ending at the
        // foot of this one.
        const next = pages[pages.findIndex((p) => p.id === activePage) + 1];
        if (!next) {
          setAutoScrollEnabled(false);
          return;
        }
        pendingNext = next.id as PageId;
      }

      animationFrame = window.requestAnimationFrame(step);
    };

    const stopEvents: Array<keyof WindowEventMap> = [
      "wheel",
      "touchstart",
      "mousedown",
      "keydown",
    ];

    stopEvents.forEach((eventName) => {
      window.addEventListener(eventName, stopAutoScroll, { passive: true });
    });

    animationFrame = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      stopEvents.forEach((eventName) => {
        window.removeEventListener(eventName, stopAutoScroll);
      });
    };
  }, [storyActive, autoScrollEnabled, activePage]);

  useEffect(() => {
    const TARGET_SPEED = 0.45;
    const ACCEL = 0.015;
    const DECEL = 0.012;

    const spinVinyl = () => {
      if (audioPlaying) {
        spinSpeedRef.current = Math.min(spinSpeedRef.current + ACCEL, TARGET_SPEED);
      } else {
        spinSpeedRef.current = Math.max(spinSpeedRef.current - DECEL, 0);
      }

      vinylRotationRef.current += spinSpeedRef.current;

      const vinylDiscs = document.querySelectorAll<HTMLElement>(".vinyl-disc-spinner");
      vinylDiscs.forEach((vinylDisc) => {
        vinylDisc.style.transform = `rotate(${vinylRotationRef.current}deg)`;
      });

      vinylRafRef.current = window.requestAnimationFrame(spinVinyl);
    };

    vinylRafRef.current = window.requestAnimationFrame(spinVinyl);
    return () => window.cancelAnimationFrame(vinylRafRef.current);
  }, [audioPlaying]);

  useEffect(() => {
    const revealTimers: number[] = [];
    const revealNodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          const delay = Number(el.dataset.revealDelay ?? 0);

          const revealTimer = window.setTimeout(() => {
            el.classList.add("is-visible");

            if (el.dataset.reveal === "stagger-children") {
              const children = Array.from(
                el.querySelectorAll<HTMLElement>("[data-stagger-child]"),
              );
              children.forEach((child, i) => {
                const base = Number(el.dataset.staggerBase ?? 80);
                const childTimer = window.setTimeout(() => {
                  child.classList.add("is-visible");
                }, i * base);
                revealTimers.push(childTimer);
              });
            }
          }, delay);
          revealTimers.push(revealTimer);

          revealObserver.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    revealNodes.forEach((node) => revealObserver.observe(node));

    const counterNodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-count]"),
    );

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const node = entry.target as HTMLElement;
          if (!entry.isIntersecting || node.dataset.animated === "true") {
            return;
          }

          node.dataset.animated = "true";

          const target = Number(node.dataset.target ?? "0");
          const decimals = Number(node.dataset.decimals ?? "0");
          const prefix = node.dataset.prefix ?? "";
          const suffix = node.dataset.suffix ?? "";
          const duration = 1200;
          const start = performance.now();

          const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const next = target * eased;
            node.textContent = formatCount(next, decimals, prefix, suffix);

            if (progress < 1) {
              window.requestAnimationFrame(tick);
            } else {
              node.textContent = formatCount(target, decimals, prefix, suffix);
            }
          };

          window.requestAnimationFrame(tick);
        });
      },
      { threshold: 0.45 },
    );

    counterNodes.forEach((node) => counterObserver.observe(node));

    return () => {
      revealTimers.forEach((timer) => window.clearTimeout(timer));
      revealObserver.disconnect();
      counterObserver.disconnect();
    };
  }, [activePage, storyActive, revealReady]);

  // The same pointer-follow lean the menu cards have, applied to the big
  // display text. Each element leans toward the pointer and settles flat
  // again as the pointer moves away, so a group of them reads as one
  // surface catching the light rather than as separate widgets.
  //
  // The perspective lives inside the transform rather than on a parent on
  // purpose: a `perspective` property would make the ancestor a 3D
  // rendering context, which silently drops backdrop-filter on anything
  // inside it - the nav panel's frosting among them.
  useEffect(() => {
    if (!revealReady) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(hover: none)").matches ||
      window.innerWidth <= 600
    ) {
      return;
    }

    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-tilt]"),
    );
    if (!nodes.length) return;

    const state = nodes.map((el) => ({ el, rx: 0, ry: 0, cx: 0, cy: 0 }));
    // Far enough away that everything starts, and ends, flat.
    let pointerX = Number.NEGATIVE_INFINITY;
    let pointerY = Number.NEGATIVE_INFINITY;
    let raf = 0;

    const onMove = (event: MouseEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
    };
    const onLeave = () => {
      pointerX = Number.NEGATIVE_INFINITY;
      pointerY = Number.NEGATIVE_INFINITY;
    };

    const tick = () => {
      // Read every rect, then write every transform. Interleaving the two
      // would force a layout flush per element instead of one per frame.
      state.forEach((s) => {
        const rect = s.el.getBoundingClientRect();
        s.cx = rect.left + rect.width / 2;
        s.cy = rect.top + rect.height / 2;
      });

      state.forEach((s) => {
        const dx = pointerX - s.cx;
        const dy = pointerY - s.cy;
        const strength = Number.isFinite(dx)
          ? Math.max(0, 1 - Math.hypot(dx, dy) / TILT_FALLOFF_PX)
          : 0;
        // Lean grows with offset and is damped by distance, so the peak of
        // offset x damping sits at half the falloff and is a quarter of the
        // gain. The 4 is what makes that peak TILT_MAX_DEG rather than a
        // quarter of it.
        const targetY = (dx / TILT_FALLOFF_PX) * TILT_MAX_DEG * 4 * strength;
        const targetX = (-dy / TILT_FALLOFF_PX) * TILT_MAX_DEG * 4 * strength;

        s.rx += ((Number.isFinite(targetX) ? targetX : 0) - s.rx) * 0.08;
        s.ry += ((Number.isFinite(targetY) ? targetY : 0) - s.ry) * 0.08;
        s.el.style.transform =
          `perspective(900px) rotateX(${s.rx.toFixed(2)}deg)` +
          ` rotateY(${s.ry.toFixed(2)}deg)`;
      });

      raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(raf);
      state.forEach((s) => {
        s.el.style.transform = "";
      });
    };
  }, [activePage, storyActive, revealReady, menuOpen]);

  useEffect(() => {
    // Same reason: "auto" would animate, and landing on a new chapter
    // halfway through a smooth scroll looks like the click did nothing.
    window.scrollTo({ top: 0, behavior: "instant" });

    // Changing chapter stops the tour, so that jumping somewhere by hand
    // does not leave the page creeping. The one exception is the tour
    // moving itself on, which is the whole point of a guided tour.
    if (tourAdvancedRef.current) {
      tourAdvancedRef.current = false;
      return;
    }
    setAutoScrollEnabled(false);
  }, [activePage]);

  useEffect(
    () => () => {
      if (pageSwapRef.current) window.clearTimeout(pageSwapRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!menuOpen) {
      setMenuSelectedIndex(pageIndex);
      setMenuFocusIndex(pageIndex);
      setMenuInfoVisible(true);
    }
  }, [menuOpen, pageIndex]);

  useEffect(() => {
    if (!menuOpen) return;
    setMenuInfoVisible(false);
    window.clearTimeout(menuInfoTimeoutRef.current);
    menuInfoTimeoutRef.current = window.setTimeout(() => {
      setMenuInfoVisible(true);
    }, 180);
    return () => window.clearTimeout(menuInfoTimeoutRef.current);
  }, [menuOpen, menuSelectedIndex]);

  useEffect(() => {
    if (!menuOpen) return;

    const motion = menuMotionRef.current;
    const details = menuDetailsRef.current;
    const rail = menuSelectorRef.current;
    const cards = menuTrackRef.current?.querySelectorAll(".menu-gallery-card");

    if (!motion || !details || !rail) return;

    gsap.set(details, { opacity: 0, x: -40 });
    gsap.set(rail, { opacity: 0, x: 60 });
    gsap.set(cards ?? [], { opacity: 0, y: 30, scale: 0.92 });
    gsap.set(motion, { opacity: 1, x: 0, scale: 1 });
    gsap.set(".portfolio-nav-overlay-backdrop", { opacity: 0 });

    const timeline = gsap.timeline();
    timeline.to(".portfolio-nav-overlay-backdrop", {
      opacity: 1,
      duration: 0.35,
      ease: "power2.out",
    });
    timeline.to(
      rail,
      {
        opacity: 1,
        x: 0,
        duration: 0.55,
        ease: "power3.out",
      },
      0,
    );
    timeline.to(
      cards ?? [],
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.55,
        stagger: 0.07,
        ease: "back.out(1.5)",
      },
      0.06,
    );
    timeline.to(
      details,
      {
        opacity: 1,
        x: 0,
        duration: 0.55,
        ease: "power3.out",
      },
      0,
    );
    menuTrackRef.current?.focus({ preventScroll: true });
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    const details = menuDetailsRef.current;
    if (!details) return;

    const timeline = gsap.timeline();
    timeline.fromTo(
      details.querySelectorAll(
        ".menu-gallery-info-rule, .portfolio-nav-label, .menu-gallery-info-tag, .portfolio-nav-title, .portfolio-nav-subtitle, .menu-gallery-info-desc, .menu-gallery-counter, .portfolio-nav-enter, .portfolio-nav-helper",
      ),
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.42,
        stagger: 0.04,
        ease: "power3.out",
      },
    );
  }, [menuOpen, menuSelectedIndex]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePortfolioMenu();
        return;
      }

      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        animateToMenuIndex((menuSelectedIndex + 1) % portfolioMenuItems.length);
        return;
      }

      if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        animateToMenuIndex(
          (menuSelectedIndex - 1 + portfolioMenuItems.length) % portfolioMenuItems.length,
        );
        return;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        handleMenuEnter();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, menuSelectedIndex]);

  const introProgress = Math.min(scrollY / viewportHeight, 1);
  const overlayOpacity = 0.18 + introProgress * 0.36;

  const handleEnterStory = () => {
    if (orbitLoading || storyActive) {
      return;
    }

    // The mixtape starts here rather than on a separate press. This click
    // is the user gesture both the audio graph and autoplay need, so it
    // has to happen in the handler itself, not later in an effect.
    mixtape.start();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStoryActive(true);
      setActivePage("story");
      window.dispatchEvent(new CustomEvent("preloaderDone"));
      return;
    }

    setOrbitLoading(true);
  };

  const handleSkipOrbit = () => {
    orbitExitRef.current?.();
  };

  /** Chapter changes used to be a hard cut: the markup swapped and the
   *  scroll jumped to the top in the same frame, which reads as a glitch
   *  rather than a transition. The outgoing chapter is faded down first and
   *  the new one mounts behind that fade, so the jump is never seen. */
  const navigateToPage = (page: PageId) => {
    if (page === activePage || pageSwapRef.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActivePage(page);
      return;
    }

    setPageSwapping(true);
    pageSwapRef.current = window.setTimeout(() => {
      pageSwapRef.current = null;
      // The effect on activePage resets the scroll; this only has to put
      // the new chapter on screen and let it come back up. The extra frame
      // gives the browser something to transition from.
      setActivePage(page);
      requestAnimationFrame(() => setPageSwapping(false));
    }, PAGE_SWAP_MS);
  };

  const goToPage = (page: PageId) => {
    navigateToPage(page);
  };

  const previousPage = pageIndex > 0 ? pages[pageIndex - 1] : null;
  const nextPage = pageIndex < pages.length - 1 ? pages[pageIndex + 1] : null;

  return (
    <div
      className={`page-shell${storyActive ? " story-active" : ""}${revealReady ? " reveal-ready" : ""}${cursorReady ? " cursor-ready" : ""}${pageSwapping ? " is-swapping" : ""}`}
    >
      <div ref={cursorWrapRef} className="dir-cursor-wrap" aria-hidden="true">
        <div ref={cursorRingRef} className="dir-cursor-ring" />
        <div ref={cursorRef} className="dir-cursor-sprite" />
        <div ref={cursorRippleRef} className="dir-cursor-ripple" />
      </div>
      <div className={`site-loader${isLoaded ? " is-loaded" : ""}`} aria-hidden={isLoaded}>
        <div className="loader-mark">
          <p className="eyebrow">Loading</p>
          <div className="loader-line" />
          <p className="loader-title">Pranav&apos;s Portfolio</p>
        </div>
      </div>
      <div className="background-media intro-background" aria-hidden="true">
        <Backdrop name="intro" override={bgOverride} active={!storyActive} />
      </div>
      <div className="background-media story-background" aria-hidden="true">
        <Backdrop name="story" override={bgOverride} active={storyActive} />
      </div>
      <div className="background-overlay" style={{ opacity: overlayOpacity }} />
      <div className="vignette-overlay" aria-hidden="true" />
      <div className="grain-overlay" aria-hidden="true" />
      {orbitLoading ? (
        <div
          ref={orbitSceneRef}
          className={`orbit-loader-scene${orbitDone ? " is-exiting" : ""}`}
          aria-label="Loading"
          role="status"
        >
          <div className="orbit-ambient" aria-hidden="true" />
          <div ref={orbitRef} className="orbit-rig">
            <svg className="orbit-dial" viewBox="0 0 200 200" aria-hidden="true">
              <circle
                className="orbit-dial-track"
                cx="100"
                cy="100"
                r="86"
                fill="none"
              />
              <circle
                className="orbit-dial-fill"
                cx="100"
                cy="100"
                r="86"
                fill="none"
                pathLength={1}
              />
            </svg>
            <div className="orbit-counter-number">
              <span className="orbit-counter-value">0</span>
              <span className="orbit-counter-suffix">%</span>
            </div>
          </div>
          <div className="orbit-text">
            <p className="orbit-label">Side A - cueing up</p>
            <div className="orbit-progress">
              <div className="orbit-progress-fill" />
            </div>
          </div>
          <button
            className="orbit-skip"
            onClick={handleSkipOrbit}
            aria-label="Skip loading animation"
          >
            skip &rarr;
          </button>
        </div>
      ) : null}
      <div className="intro-veil" aria-hidden="true" />

      {storyActive ? (
        <>
          <button
            type="button"
            className="portfolio-menu-toggle"
            aria-label="Open circular portfolio navigation"
            aria-expanded={menuOpen}
            onClick={openPortfolioMenu}
          >
            <span className="portfolio-menu-lines" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>

          {menuOpen ? (
            <div
              className="portfolio-nav-overlay"
              aria-hidden={!menuOpen}
            >
              <div
                className="portfolio-nav-overlay-backdrop"
                onClick={closePortfolioMenu}
              />
              <div className="portfolio-nav-panel">
                <section className="portfolio-nav-stage">
                  <button
                    type="button"
                    className="portfolio-nav-close"
                    aria-label="Close circular navigation"
                    onClick={closePortfolioMenu}
                  >
                    &times;
                  </button>
                  <div className="portfolio-nav-motion" ref={menuMotionRef}>
                    <div
                      className="portfolio-nav-selector portfolio-nav-selector--inertia"
                      ref={menuSelectorRef}
                      aria-label="Navigation gallery"
                    >
                      <div className="portfolio-nav-rail-glow" aria-hidden="true" />
                      <PortfolioMenuGallery
                        items={portfolioMenuItems}
                        activeIndex={menuSelectedIndex}
                        onSelect={animateToMenuIndex}
                        onEnter={handleMenuEnter}
                        trackRef={menuTrackRef}
                      />
                    </div>
                    <div className={`portfolio-nav-core portfolio-nav-core--inertia${menuInfoVisible ? " is-visible" : ""}`} ref={menuDetailsRef}>
                      <div className="menu-gallery-info-rule" aria-hidden="true" />
                      <p className="portfolio-nav-label">Current selection</p>
                      <span className="menu-gallery-info-tag">[ {menuActiveItem.tag} ]</span>
                      <h2 className="portfolio-nav-title">
                        {/* The lean goes on this span, not the heading:
                            GSAP animates the heading's own transform as
                            part of the menu's entrance stagger. */}
                        <span className="portfolio-nav-title-lean" data-tilt>
                          {menuActiveItem.title}
                        </span>
                      </h2>
                      <p className="portfolio-nav-subtitle">{menuActiveItem.subtitle}</p>
                      <p className="menu-gallery-info-desc">{menuActiveItem.description}</p>
                      <div className="menu-gallery-counter">
                        <span className="menu-gallery-counter-rule" aria-hidden="true" />
                        <span className="menu-gallery-counter-text">
                          {String(menuSelectedIndex + 1).padStart(2, "0")}
                          <span className="menu-gallery-counter-sep"> / </span>
                          {String(portfolioMenuItems.length).padStart(2, "0")}
                        </span>
                        <span className="menu-gallery-counter-rule" aria-hidden="true" />
                      </div>
                      <button
                        type="button"
                        className="portfolio-nav-enter"
                        onClick={handleMenuEnter}
                        aria-label={`View ${menuActiveItem.title}`}
                      >
                        View {menuActiveItem.title} <span aria-hidden="true">&rarr;</span>
                      </button>
                      <p className="portfolio-nav-helper">
                        Drag to spin the gallery, then press enter to step into that chapter.
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          ) : null}

        </>
      ) : null}

      {storyActive ? (
        <MixtapeDeck
          track={mixtape.track}
          trackIndex={mixtape.trackIndex}
          playing={mixtape.playing}
          progress={mixtape.progress}
          duration={mixtape.duration}
          onToggle={mixtape.toggle}
          onSeek={mixtape.seek}
          onRestart={mixtape.restart}
          onNudge={mixtape.nudge}
          activePage={activePage}
          onSelect={(id) => {
            navigateToPage(id);
            mixtape.selectTrack(id);
          }}
        />
      ) : null}

      <header className="landing-stage">
        <div className="landing-copy" data-reveal>
          <p className="landing-eyebrow">Data &amp; AI Engineer - Los Angeles, CA</p>
          <ParticleText
            text={"Pranav\nChopdekar"}
            fontSize={84}
            color="rgba(255, 255, 255, 0.97)"
            particleSize={2.6}
            particleDensity={2}
            mouseRadius={90}
            mouseForce={7}
            animSpeed={0.05}
            className="hero-particle-text"
          />
          <p className="landing-role">
            I build data and AI systems that survive production - knowledge
            graphs, retrieval pipelines, and the models behind them.
          </p>
          <p className="landing-meta">
            MS Data Science, CU Boulder · Data Engineering Associate at XTRIUM
          </p>
          <div className="contact-links landing-links">
            <a
              className="contact-link contact-link--primary"
              href="/Pranav_Chopdekar_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="hover"
            >
              Résumé <span aria-hidden="true">↗</span>
            </a>
            <a
              className="contact-link"
              href="mailto:pranavchopdekarjobs@gmail.com"
              data-cursor="hover"
            >
              Email
            </a>
            <a
              className="contact-link"
              href="https://www.linkedin.com/in/pranavchopdekar/"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="hover"
            >
              LinkedIn <span aria-hidden="true">↗</span>
            </a>
            <a
              className="contact-link"
              href="https://github.com/Whauv"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="hover"
            >
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
          <button
            type="button"
            className="scroll-invite"
            aria-label="Enter the story"
            onClick={handleEnterStory}
            disabled={orbitLoading}
          >
            Enter the story <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </header>

      <main className="layout" aria-hidden={!storyActive || !revealReady}>
        {storyActive ? (
          <div className="story-shell">
            <div className="story-visit-counter" aria-label="Visit count">
              <VisitCounter />
            </div>
            {activePage === "story" ? (
              <>
                <section className="intro-section">
                  <SectionHalo words={haloSets.story} className="section-halo--story" />
                  <div className="section-rule" aria-hidden="true" />
                  <p className="eyebrow" data-reveal="fade-left" data-reveal-delay={0}>
                    Chapter one
                  </p>
                  <h2 className="hero-title" data-reveal="clip-wipe" data-reveal-delay={120}>
                    Pipelines, knowledge graphs, and the models that run
                    on them.
                  </h2>
                  <div className="intro-grid">
                    <div className="intro-main">
                      <p className="hero-copy text-scrim">
                        I&apos;m a Data Engineering Associate at XTRIUM,
                        building a Neo4j knowledge graph of materials and the
                        pipelines that feed it. Before that: XGBoost over 50,000+
                        user sessions at Goodie Bag, and spectral CNNs at CU
                        Boulder that cut training time by 30%. The projects here
                        are the same instinct, unsupervised.
                      </p>
                    </div>
                    <aside className="credentials-rail" aria-label="Current lens">
                      <p className="status-label">Currently</p>
                      <div className="status-value">
                        Data Engineering Associate at XTRIUM
                      </div>
                      <div className="status-list">
                        {credentials.map((item) => (
                          <span key={item}>{item}</span>
                        ))}
                      </div>
                    </aside>
                  </div>
                  <ClippedGallery />
                  <nav className="inline-actions" aria-label="Portfolio navigation">
                    <button
                      type="button"
                      className="inline-toggle"
                      onClick={() => goToPage("timeline")}
                    >
                      Follow the timeline <span aria-hidden="true">&rarr;</span>
                    </button>
                    <button
                      type="button"
                      className="inline-toggle"
                      onClick={() => goToPage("projects")}
                    >
                      Jump to projects <span aria-hidden="true">&rarr;</span>
                    </button>
                    <button
                      type="button"
                      className="inline-toggle"
                      onClick={() => setAutoScrollEnabled((value) => !value)}
                      aria-pressed={autoScrollEnabled}
                    >
                      {autoScrollEnabled ? "Pause guided scroll" : "Play guided scroll"}{" "}
                      <span aria-hidden="true">&rarr;</span>
                    </button>
                  </nav>
                </section>
              </>
            ) : null}

            {activePage === "timeline" ? (
              <>
                <section className="timeline-section" data-reveal>
                  <SectionHalo
                    words={haloSets.timeline}
                    className="section-halo--timeline"
                  />
                  <SignalField className="signal-field--timeline" />
                  <div className="section-rule" aria-hidden="true" />
                  <p className="eyebrow">Timeline</p>
                  <h2>Seven roles since 2022, each one closer to the work I want.</h2>
                  <div
                    className="timeline-rule draw-line"
                    data-reveal
                    data-reveal-delay={0}
                    style={{
                      height: "1px",
                      background: "rgba(255,255,255,0.15)",
                      marginBottom: "2rem",
                      width: "100%",
                    }}
                  />
                  <ol className="role-track">
                    {ROLES.map((role, index) => (
                      <li
                        className="role-item"
                        key={`${role.org}-${role.period}`}
                        data-reveal
                        data-reveal-delay={Math.min(index, 4) * 90}
                      >
                        <div className="role-rail" aria-hidden="true">
                          <span className="role-dot" />
                        </div>
                        <div className="role-body">
                          <p className="role-period">{role.period}</p>
                          <h3 className="role-title">{role.title}</h3>
                          <p className="role-org">
                            {role.org} <span className="role-kind">· {role.kind}</span>
                          </p>
                          <p className="role-place">{role.place}</p>
                          <ul className="role-points">
                            {role.points.map((point) => (
                              <li key={point}>{point}</li>
                            ))}
                          </ul>
                          <div className="role-stack">
                            {role.stack.map((item) => (
                              <span key={item} className="role-chip">
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="proof-section">
                  <div className="section-rule" aria-hidden="true" />
                  <p className="eyebrow">Signals</p>
                  <h2>
                    The visible milestones are only interesting because of what
                    they imply.
                  </h2>
                  <div className="proof-grid">
                    {proofPoints.map((point, index) => (
                      <article
                        className="proof-item"
                        key={point.metric}
                        data-reveal="scale-pop"
                        data-reveal-delay={index * 110}
                        style={{
                          ["--stagger" as string]: `${index % 2 === 0 ? 0 : 2.5}rem`,
                          ["--metric-chars" as string]: point.metric.length,
                        }}
                      >
                        <div
                          className="proof-metric"
                          data-tilt
                          data-count={point.value !== undefined ? "" : undefined}
                          data-target={point.value}
                          data-decimals={point.decimals ?? 0}
                          data-prefix={point.prefix ?? ""}
                          data-suffix={point.suffix ?? ""}
                          aria-label={point.metric}
                        >
                          {point.metric}
                        </div>
                        <div className="proof-caption-rule" aria-hidden="true" />
                        <p className="proof-caption">{point.caption}</p>
                      </article>
                    ))}
                  </div>
                </section>
              </>
            ) : null}

            {activePage === "projects" ? (
              <section className="projects-section">
                <SectionHalo
                  words={haloSets.projects}
                  className="section-halo--projects"
                />
                <div className="section-rule" aria-hidden="true" />
                <p className="eyebrow">Selected work</p>
                <h2>Three projects worth your time, and five more if you have it.</h2>
                <div
                  className="draw-line"
                  data-reveal
                  data-reveal-delay={0}
                  style={{ height: "1px", background: "var(--line-strong)", marginBottom: "0" }}
                />
                <ProjectGrid />
              </section>
            ) : null}

            {activePage === "projects" ? (
              <section className="skills-section">
                <div className="section-rule" aria-hidden="true" />
                <p className="eyebrow">Toolkit</p>
                <h2>Everything above was built with some of this.</h2>
                <div className="skills-grid">
                  {SKILL_GROUPS.map((group, index) => (
                    <article
                      className="skill-group"
                      key={group.title}
                      data-reveal="scale-pop"
                      data-reveal-delay={index * 90}
                    >
                      <h3 className="skill-group-title">{group.title}</h3>
                      <p className="skill-group-blurb">{group.blurb}</p>
                      <ul className="skill-list">
                        {group.skills.map((skill) => {
                          const uses = usageFor(skill);
                          return (
                            <li className="skill-chip" key={skill}>
                              <span className="skill-chip-name">{skill}</span>
                              {uses > 0 ? (
                                <span
                                  className="skill-chip-count"
                                  title={`Used in ${uses} ${
                                    uses === 1 ? "role or project" : "roles and projects"
                                  } on this site`}
                                >
                                  {uses}
                                </span>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>
                    </article>
                  ))}
                </div>
                <p className="skills-note">
                  The number on a chip is how many roles and projects on this
                  site actually use it.
                </p>
              </section>
            ) : null}

            {activePage === "contact" ? (
              <section className="contact-scene" data-reveal>
                <SectionHalo
                  words={haloSets.contact}
                  className="section-halo--contact"
                />
                <SignalField className="signal-field--contact" />
                <div className="section-rule" aria-hidden="true" />
                <p className="eyebrow">Next scene</p>
                <h2 data-reveal="clip-wipe">
                  I&apos;m looking for data and AI engineering work.
                </h2>
                <div className="contact-grid">
                  <div className="contact-copy">
                    <p className="closing-copy text-scrim">
                      I finish my MS in Data Science at CU Boulder in May 2026
                      and I&apos;m based in Los Angeles. Right now that means
                      knowledge graphs and ingestion pipelines at XTRIUM, and
                      eight projects of my own on the side.
                    </p>
                    <p className="contact-note text-scrim">
                      The fastest way to reach me is email. If you want the
                      short version first, the résumé is one click away; if you
                      want the long version, the code is all public.
                    </p>
                    <div className="contact-links">
                      <a
                        className="contact-link contact-link--primary"
                        href="/Pranav_Chopdekar_Resume.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="hover"
                      >
                        Résumé <span aria-hidden="true">↗</span>
                      </a>
                      <a
                        className="contact-link"
                        href="mailto:pranavchopdekarjobs@gmail.com"
                        data-cursor="hover"
                      >
                        Email
                      </a>
                      <a
                        className="contact-link"
                        href="https://www.linkedin.com/in/pranavchopdekar/"
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="hover"
                      >
                        LinkedIn <span aria-hidden="true">↗</span>
                      </a>
                      <a
                        className="contact-link"
                        href="https://github.com/Whauv"
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="hover"
                      >
                        GitHub <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </div>
                  <ChatForm />
                </div>
              </section>
            ) : null}

            <footer className="page-footer">
              <div className="page-footer-rule" aria-hidden="true" />
              <div className="page-footer-actions">
                {previousPage ? (
                  <button
                    type="button"
                    className="inline-toggle page-nav-btn prev"
                    onClick={() => goToPage(previousPage.id)}
                  >
                    Previous: {previousPage.label} <span aria-hidden="true">&rarr;</span>
                  </button>
                ) : (
                  <span />
                )}
                {nextPage ? (
                  <button
                    type="button"
                    className="inline-toggle page-nav-btn next"
                    onClick={() => goToPage(nextPage.id)}
                  >
                    Next: {nextPage.label} <span aria-hidden="true">&rarr;</span>
                  </button>
                ) : (
                  <span />
                )}
              </div>
            </footer>
          </div>
        ) : null}
      </main>
    </div>
  );
}
