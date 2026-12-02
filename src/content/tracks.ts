export type PageId = "story" | "timeline" | "projects" | "contact";

export interface Track {
  id: PageId;
  no: string;
  title: string;
  side: string;
  artist: string;
  src: string;
  tint: string;
}

export const TRACKS: Track[] = [
  {
    id: "story",
    no: "01",
    title: "Feel Good",
    side: "Origin",
    artist: "Clara La San · 97Kickstvr",
    src: "/audio/01-feel-good.mp3",
    tint: "var(--cyan)",
  },
  {
    id: "timeline",
    no: "02",
    title: "bye",
    side: "Journey",
    artist: "Ariana Grande · Altare",
    src: "/audio/02-bye.mp3",
    tint: "var(--violet)",
  },
  {
    id: "projects",
    no: "03",
    title: "Endless Love",
    side: "Work",
    artist: "Wave phonk",
    src: "/audio/03-endless-love.mp3",
    tint: "var(--magenta)",
  },
  {
    id: "contact",
    no: "04",
    title: "Astra",
    side: "Signal",
    artist: "Altare · Devilish Trio",
    src: "/audio/04-astra.mp3",
    tint: "var(--ice)",
  },
];
