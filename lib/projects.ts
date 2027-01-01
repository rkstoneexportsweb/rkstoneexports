import { stones, type Finish } from "./catalogue";

export type Project = {
  title: string;
  colour: string;
  finish: Finish;
  src: string;
  illustrative: boolean;
};

// Replace each sample with approved photography and its actual product pairing.
// A photo is registered once, even when it appears in multiple views.
const entries: Project[] = [
  { title: "Courtyard living room", colour: "Grey", finish: "Polished", src: "/projects/lounge.webp", illustrative: true },
  { title: "Pool terrace", colour: "Yellow", finish: "Tumbled", src: "/projects/pool.webp", illustrative: true },
  { title: "Garden walkway", colour: "Black", finish: "Shot Blasted", src: "/projects/path.webp", illustrative: true },
  { title: "Kitchen island", colour: "Green", finish: "Lapothra", src: "/projects/kitchen.webp", illustrative: true },
  { title: "Arched entrance hall", colour: "Grey", finish: "Polished", src: "/projects/hall.webp", illustrative: true },
  { title: "Terrace feature wall", colour: "Chocolate", finish: "Leather", src: "/projects/terrace.webp", illustrative: true },
  { title: "Pool steps", colour: "Yellow", finish: "Tumbled", src: "/projects/steps.webp", illustrative: true },
  { title: "Garden staircase", colour: "Black", finish: "Shot Blasted", src: "/projects/garden.webp", illustrative: true },
  { title: "Garden bathroom", colour: "Green", finish: "Lapothra", src: "/projects/bath.webp", illustrative: true },
];

export const projects = entries.flatMap((entry) => {
  const index = stones.findIndex(s => s.colour === entry.colour && s.available.includes(entry.finish));
  return index < 0 ? [] : [{ ...entry, index }];
});

export function projectLabel(p: Project) {
  return p.title + " · " + p.colour + " limestone · " + p.finish;
}
