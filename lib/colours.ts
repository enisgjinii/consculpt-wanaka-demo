// Sampled from references/05_colour_swatches.jpg (median of tile centres). Approximate: the manufacturer notes real colours deviate.
export type Colour = { name: string; group: "Moody" | "Bright" | "Pastel"; hex: string };
export const COLOURS: Colour[] = [
  {
    "name": "Bowen Black",
    "group": "Moody",
    "hex": "#4f6074"
  },
  {
    "name": "Black Nevis",
    "group": "Moody",
    "hex": "#828c95"
  },
  {
    "name": "Coronet Smoke",
    "group": "Moody",
    "hex": "#8d949b"
  },
  {
    "name": "Mt Rosa Grey",
    "group": "Moody",
    "hex": "#b8c0c4"
  },
  {
    "name": "Coal Pit Grey",
    "group": "Moody",
    "hex": "#d1d6da"
  },
  {
    "name": "Aspiring White",
    "group": "Moody",
    "hex": "#ebecee"
  },
  {
    "name": "One Mile Black",
    "group": "Bright",
    "hex": "#32373d"
  },
  {
    "name": "Moonlight Blue",
    "group": "Bright",
    "hex": "#527faf"
  },
  {
    "name": "Crichton Mocha",
    "group": "Bright",
    "hex": "#9f8f9e"
  },
  {
    "name": "Tobins Sage",
    "group": "Bright",
    "hex": "#a0b8b5"
  },
  {
    "name": "Skippers Gold",
    "group": "Bright",
    "hex": "#e69d73"
  },
  {
    "name": "Macetown Nude",
    "group": "Bright",
    "hex": "#c7a69c"
  },
  {
    "name": "Dart Grey",
    "group": "Pastel",
    "hex": "#a5b1ba"
  },
  {
    "name": "Rees Mint",
    "group": "Pastel",
    "hex": "#d4e8e7"
  },
  {
    "name": "Vanilla Saddle",
    "group": "Pastel",
    "hex": "#e9e4e0"
  },
  {
    "name": "Lomond Blush",
    "group": "Pastel",
    "hex": "#e4ced0"
  },
  {
    "name": "Mason Blue",
    "group": "Pastel",
    "hex": "#9dbbd5"
  },
  {
    "name": "Wentworth Teal",
    "group": "Pastel",
    "hex": "#748d91"
  }
];
