import { useCallback, useEffect, useRef, useState } from "react";
import { TRACKS, type PageId } from "../content/tracks";

// Drives --bass on <html> from live frequency data so CSS can react to the mix.
//
// The track is deliberately NOT derived from the active page: navigating
// between chapters used to restart the audio every time. Playback only
// changes when the listener changes it, or when a track runs out and the
// next one takes over.
export function useMixtape() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const binsRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const rafRef = useRef(0);
  const smoothedRef = useRef(0);
  /** Set when a track change should carry playback across the swap. */
  const resumeRef = useRef(false);

  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const track = TRACKS[trackIndex];

  const sourceFor = useCallback((item: (typeof TRACKS)[number]) => {
    const probe = audioRef.current;
    const opusOk = probe?.canPlayType('audio/webm; codecs="opus"');
    return opusOk === "probably" || opusOk === "maybe"
      ? item.src
      : item.srcFallback;
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    // Not looping: the mixtape rolls on to the next side instead.
    audio.loop = false;
    audio.crossOrigin = "anonymous";
    audio.volume = 0.7;
    audioRef.current = audio;

    const onTime = () => {
      setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
      setDuration(audio.duration || 0);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      resumeRef.current = true;
      setTrackIndex((i) => (i + 1) % TRACKS.length);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.pause();
      audio.src = "";
    };
  }, []);

  // Load whichever track is selected, and keep playing if we were playing.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;

    const shouldResume = resumeRef.current || !audio.paused;
    resumeRef.current = false;

    audio.src = sourceFor(track);
    setProgress(0);
    if (shouldResume) void audio.play().catch(() => undefined);
  }, [sourceFor, track]);

  useEffect(() => {
    const root = document.documentElement;

    const tick = () => {
      const analyser = analyserRef.current;
      const bins = binsRef.current;
      let level = 0;

      if (analyser && bins && !audioRef.current?.paused) {
        analyser.getByteFrequencyData(bins);
        // Low end only: the first ~8 bins are where phonk lives.
        let sum = 0;
        for (let i = 0; i < 8; i += 1) sum += bins[i];
        level = sum / (8 * 255);
      }

      smoothedRef.current += (level - smoothedRef.current) * 0.12;
      root.style.setProperty("--bass", smoothedRef.current.toFixed(3));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      root.style.setProperty("--bass", "0");
    };
  }, []);

  const buildGraph = useCallback(() => {
    // The graph can only be built inside a user gesture.
    if (ctxRef.current) return;

    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const audio = audioRef.current;
    if (!audio) return;

    const source = ctx.createMediaElementSource(audio);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.8;
    source.connect(analyser);
    analyser.connect(ctx.destination);

    ctxRef.current = ctx;
    analyserRef.current = analyser;
    binsRef.current = new Uint8Array(analyser.frequencyBinCount);
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    buildGraph();
    void ctxRef.current?.resume();
    if (!audio.src) audio.src = sourceFor(track);
    void audio.play().catch(() => undefined);
  }, [buildGraph, sourceFor, track]);

  /** Start the mixtape if it is not already running. Safe to call more
   *  than once, and it must be called from inside a user gesture - the
   *  graph needs one, and so does autoplay. Entering the story counts. */
  const start = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.paused) return;

    buildGraph();
    void ctxRef.current?.resume();
    if (!audio.src) audio.src = sourceFor(track);
    void audio.play().catch(() => undefined);
  }, [buildGraph, sourceFor, track]);

  /** Picking a side from the tracklist is the one navigation that does
   *  change the music, because the listener asked for it. */
  const selectTrack = useCallback(
    (id: PageId) => {
      const next = TRACKS.findIndex((t) => t.id === id);
      if (next < 0) return;

      if (next === trackIndex) {
        // Same side: treat it as "start this", not "restart this".
        const audio = audioRef.current;
        if (audio?.paused) toggle();
        return;
      }

      buildGraph();
      void ctxRef.current?.resume();
      resumeRef.current = true;
      setTrackIndex(next);
    },
    [buildGraph, toggle, trackIndex],
  );

  const seek = useCallback((ratio: number) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    audio.currentTime = ratio * audio.duration;
  }, []);

  /** Back to the top of the current side, without stopping it. */
  const restart = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    setProgress(0);
  }, []);

  /** Jump by a number of seconds, clamped to the track. */
  const nudge = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    audio.currentTime = Math.min(
      audio.duration,
      Math.max(0, audio.currentTime + seconds),
    );
  }, []);

  return {
    track,
    trackIndex,
    playing,
    progress,
    duration,
    toggle,
    start,
    seek,
    restart,
    nudge,
    selectTrack,
  };
}
