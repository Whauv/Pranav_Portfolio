import { useCallback, useEffect, useRef, useState } from "react";
import { TRACKS, type PageId } from "../content/tracks";

// Drives --bass on <html> from live frequency data so CSS can react to the mix.
export function useMixtape(activePage: PageId) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const binsRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const rafRef = useRef(0);
  const smoothedRef = useRef(0);

  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const trackIndex = Math.max(0, TRACKS.findIndex((t) => t.id === activePage));
  const track = TRACKS[trackIndex];

  const sourceFor = useCallback((item: typeof track) => {
    const probe = audioRef.current;
    const opusOk = probe?.canPlayType('audio/webm; codecs="opus"');
    return opusOk === "probably" || opusOk === "maybe"
      ? item.src
      : item.srcFallback;
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audio.loop = true;
    audio.crossOrigin = "anonymous";
    audio.volume = 0.7;
    audioRef.current = audio;

    const onTime = () => {
      setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
      setDuration(audio.duration || 0);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.pause();
      audio.src = "";
    };
  }, []);

  // Swap source when the chapter changes, keeping play state.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;

    const wasPlaying = !audio.paused;
    audio.src = sourceFor(track);
    setProgress(0);
    if (wasPlaying) void audio.play().catch(() => undefined);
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

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    // The graph can only be built inside a user gesture.
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyser.connect(ctx.destination);

      ctxRef.current = ctx;
      analyserRef.current = analyser;
      binsRef.current = new Uint8Array(analyser.frequencyBinCount);
    }

    void ctxRef.current.resume();
    if (!audio.src) audio.src = sourceFor(track);
    void audio.play().catch(() => undefined);
  }, [sourceFor, track]);

  const seek = useCallback((ratio: number) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    audio.currentTime = ratio * audio.duration;
  }, []);

  return { track, trackIndex, playing, progress, duration, toggle, seek };
}
