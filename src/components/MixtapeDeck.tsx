import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { TRACKS, type PageId, type Track } from "../content/tracks";

function timecode(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** How far the skip-forward control jumps, as the reference player does. */
const SKIP_SECONDS = 30;

interface Props {
  track: Track;
  trackIndex: number;
  playing: boolean;
  progress: number;
  duration: number;
  onToggle: () => void;
  onSeek: (ratio: number) => void;
  onRestart: () => void;
  onNudge: (seconds: number) => void;
  onSelect: (id: PageId) => void;
  /** The chapter being read, which no longer has to be the track playing. */
  activePage: PageId;
}

/**
 * A CD sleeve with the disc riding out of it, over a separate playback
 * card - the shape of the "CD envelope player" this was asked to follow.
 * The sleeve and disc are drawn in CSS rather than shipped as artwork, so
 * the deck still carries no asset of its own.
 *
 * The track list below the card is this site's own addition and is load
 * bearing: the deck doubles as chapter navigation.
 */
export function MixtapeDeck({
  track,
  trackIndex,
  playing,
  progress,
  duration,
  onToggle,
  onSeek,
  onRestart,
  onNudge,
  onSelect,
  activePage,
}: Props) {
  const barRef = useRef<HTMLDivElement>(null);

  const scrub = (clientX: number) => {
    const bar = barRef.current;
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    onSeek(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)));
  };

  /**
   * Pointer events with capture, so a drag keeps seeking once the pointer
   * has left the 3px bar. Only mousedown was handled before, which made
   * the bar a click target and nothing more.
   */
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    scrub(event.clientX);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    scrub(event.clientX);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <aside
      className={`deck${playing ? " is-playing" : ""}`}
      aria-label="Soundtrack and chapter navigation"
    >
      {/* The sleeve sits over the disc, so the disc reads as sliding out
          from inside it rather than past it. */}
      <div className="deck-sleeve-area">
        {/* Two elements, because the slide and the spin cannot share one
            transform: an animation on `transform` replaces the whole
            property, so the disc would lose its centring and drop. The
            outer one positions and slides, the inner one only rotates. */}
        <div className="deck-disc" aria-hidden="true">
          <div className="deck-disc-face">
            <span className="deck-disc-rings" />
            <span className="deck-disc-sheen" />
            <span className="deck-disc-hub">
              <span className="deck-disc-hole" />
            </span>
          </div>
        </div>
        <div className="deck-sleeve" aria-hidden="true">
          <span className="deck-sleeve-flap" />
          <span className="deck-sleeve-line" />
          <span className="deck-sleeve-no">{track.no}</span>
        </div>
      </div>

      <div className="deck-card">
        <div className="deck-card-head">
          <span className="deck-eq" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="deck-card-label">
            {playing ? "Listening now" : "Paused"}
          </span>
        </div>

        <div className="deck-card-main">
          <div className="deck-meta">
            <span className="deck-title">{track.title}</span>
            <span className="deck-artist">{track.artist}</span>
          </div>

          <div className="deck-controls">
            <button
              type="button"
              className="deck-ctl"
              onClick={onRestart}
              aria-label="Restart track"
              data-cursor="hover"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path
                  d="M2.4 5.2A5 5 0 1 1 2 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path d="M0.6 1.8V5.4H4.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <button
              type="button"
              className="deck-play"
              onClick={onToggle}
              aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
              data-cursor="hover"
            >
              {playing ? (
                <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true">
                  <rect x="0" y="0" width="3.5" height="14" rx="1" fill="currentColor" />
                  <rect x="8.5" y="0" width="3.5" height="14" rx="1" fill="currentColor" />
                </svg>
              ) : (
                <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true">
                  <path d="M0 0L12 7L0 14V0Z" fill="currentColor" />
                </svg>
              )}
            </button>

            <button
              type="button"
              className="deck-ctl"
              onClick={() => onNudge(SKIP_SECONDS)}
              aria-label={`Skip forward ${SKIP_SECONDS} seconds`}
              data-cursor="hover"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M1.5 2L9 7L1.5 12V2Z" fill="currentColor" />
                <rect x="10.8" y="2" width="1.7" height="10" rx="0.8" fill="currentColor" />
              </svg>
            </button>
          </div>
        </div>

        <div
          ref={barRef}
          className="deck-bar"
          role="slider"
          tabIndex={0}
          aria-label="Audio progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") onSeek(Math.max(0, progress - 0.05));
            if (e.key === "ArrowRight") onSeek(Math.min(1, progress + 0.05));
          }}
          data-cursor="hover"
        >
          <span
            className="deck-bar-fill"
            style={{ transform: `scaleX(${progress})` }}
          />
          <span
            className="deck-bar-thumb"
            style={{ left: `${progress * 100}%` }}
          />
        </div>

        <div className="deck-time">
          <span>{timecode(progress * duration)}</span>
          <span>{timecode(duration)}</span>
        </div>
      </div>

      <ol className="deck-list">
        {TRACKS.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              className={
                "deck-track" +
                (i === trackIndex ? " is-current" : "") +
                (item.id === activePage ? " is-page" : "")
              }
              onClick={() => onSelect(item.id)}
              aria-current={item.id === activePage ? "page" : undefined}
              title={
                i === trackIndex
                  ? `Now playing · go to ${item.side}`
                  : `Play ${item.title} · go to ${item.side}`
              }
              data-cursor="hover"
            >
              <span className="deck-track-no">{item.no}</span>
              {/* The song, not the chapter. Which chapter a side opens is
                  still carried by the tooltip, aria-current and the
                  is-page marker down the left edge. */}
              <span className="deck-track-side">{item.title}</span>
              <span className="deck-track-eq" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </button>
          </li>
        ))}
      </ol>
    </aside>
  );
}
