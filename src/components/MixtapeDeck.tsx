import { useRef } from "react";
import { TRACKS, type PageId, type Track } from "../content/tracks";

function timecode(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

interface Props {
  track: Track;
  trackIndex: number;
  playing: boolean;
  progress: number;
  duration: number;
  onToggle: () => void;
  onSeek: (ratio: number) => void;
  onSelect: (id: PageId) => void;
  /** The chapter being read, which no longer has to be the track playing. */
  activePage: PageId;
}

export function MixtapeDeck({
  track,
  trackIndex,
  playing,
  progress,
  duration,
  onToggle,
  onSeek,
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

  return (
    <aside className={`deck${playing ? " is-playing" : ""}`} aria-label="Soundtrack and chapter navigation">
      <div className="deck-disc-area">
        <div className="deck-disc" data-cursor="hover">
          <div className="deck-disc-sheen" aria-hidden="true" />
          <div className="deck-disc-rings" aria-hidden="true" />
          <div className="deck-disc-hub">
            <span className="deck-disc-no">{track.no}</span>
          </div>
        </div>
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
      </div>

      <div className="deck-now">
        <span className="deck-now-label">Side {track.no} — {track.side}</span>
        <span className="deck-now-title">{track.title}</span>
        <span className="deck-now-artist">{track.artist}</span>
      </div>

      <div
        ref={barRef}
        className="deck-bar"
        role="slider"
        tabIndex={0}
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        onMouseDown={(e) => scrub(e.clientX)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") onSeek(Math.max(0, progress - 0.05));
          if (e.key === "ArrowRight") onSeek(Math.min(1, progress + 0.05));
        }}
        data-cursor="hover"
      >
        <span className="deck-bar-fill" style={{ transform: `scaleX(${progress})` }} />
      </div>
      <div className="deck-time">
        <span>{timecode(progress * duration)}</span>
        <span>{timecode(duration)}</span>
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
              <span className="deck-track-side">{item.side}</span>
              <span className="deck-track-eq" aria-hidden="true">
                <i /><i /><i />
              </span>
            </button>
          </li>
        ))}
      </ol>
    </aside>
  );
}
