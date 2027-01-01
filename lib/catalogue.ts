export const company = {
  name: "RK Stone Exports",
  email: "rkstoneexports@gmail.com",
  phone: "919848128577",
  location: "Chengole, Tandur, Telangana 501141, India",
  owner: "Chandra Mohan Kalva",
  gst: "36ANTPK9528M3ZY",
};
const standard = {
  Natural:
    "The original split surface, with the texture of the stone left intact.",
  Leather: "A softly textured surface with a subtle matte finish.",
  Satin: "A smooth surface with a gentle sheen.",
  Polished: "A glossy surface that reflects light and brings out the colour.",
  Tumbled: "Softened edges and a weathered surface.",
};
const specialDescriptions = {
  Lapothra: "A brushed surface with a soft sheen and fine changes in texture.",
  "Shot Blasted": "A finely pitted surface with an even, matte appearance.",
  "Tumbled + Leather": "Softened edges with a gently textured face.",
  "Shot Blasted + Leather": "A blasted surface softened by brushing.",
  "Satin + Shot Blasted + Re-Leather": "A satin base, lightly blasted and brushed again.",
  "Tumbled + Leather + Shot Blasted + Re-Leather": "Rounded edges and a layered, brushed texture.",
};
export const finishes = { ...standard, ...specialDescriptions };
export const standardNames = Object.keys(standard) as (keyof typeof standard)[];
export const specials = Object.keys(specialDescriptions) as (keyof typeof specialDescriptions)[];
export type Finish = keyof typeof finishes;
export const finishNames = Object.keys(finishes) as Finish[];
export function isIllustration(finish: Finish) {
  return finish === "Tumbled" || finish in specialDescriptions;
}

// Provisional special finishes. This is the single availability list for each colour.
const common: Finish[] = ["Natural", "Leather", "Satin"];
export const stones: {
  colour: string;
  available: Finish[];
  description: string;
}[] = [
  {
    colour: "Grey",
    available: [...common, "Polished", "Tumbled", "Lapothra", "Shot Blasted + Leather",
      "Tumbled + Leather + Shot Blasted + Re-Leather"],
    description: "Cool grey with subtle variations in tone.",
  },
  {
    colour: "Yellow",
    available: [...common, "Tumbled", "Tumbled + Leather"],
    description: "Warm ochre and soft golden tones.",
  },
  {
    colour: "Black",
    available: [...common, "Shot Blasted"],
    description: "Deep charcoal with a bold, dark surface.",
  },
  {
    colour: "Green",
    available: [...common, "Polished", "Lapothra"],
    description: "Pale green with soft, earthy undertones.",
  },
  {
    colour: "Chocolate",
    available: [...common, "Satin + Shot Blasted + Re-Leather"],
    description: "Rich brown with hints of red.",
  },
];
export const sizes = [
  { name: "610 × 610 mm (2′ × 2′)", area: 4 },
  { name: "610 × 457 mm (2′ × 1½′)", area: 3 },
  { name: "610 × 914 mm (2′ × 3′)", area: 6 },
  { name: "610 × 1219 mm (2′ × 4′)", area: 8 },
];
export function photo(colour: string, finish: Finish) {
  return (
    "/stone/" + finish.toLowerCase().replace(/[^a-z]+/g, "-") + "-" + colour.toLowerCase() + ".webp"
  );
}
export function estimate(
  area: number,
  metric: boolean,
  waste: number,
  size: number,
) {
  if (!(area > 0 && waste >= 0 && waste <= 50 && sizes[size])) return 0;
  const result = Math.ceil(
    ((area / (metric ? 0.09290304 : 1)) * (100 + waste)) /
      (100 * sizes[size].area) -
      1e-9,
  );
  return Number.isSafeInteger(result) ? result : 0;
}
export type QuoteItem = { name: string; size: string; quantity: string };
