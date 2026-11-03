# Consculpt Wānaka reference notes
Official product: https://www.consculpt.co.nz/products/wanaka
Official colours: https://www.consculpt.co.nz/pages/colours
Verified: external diameter 365 mm, height 120 mm, GFRC concrete, 10 kg.
Unknowns requiring estimation or owner/CAD measurements: flute count, flute depth, rim thickness, bowl depth, base profile, wall thickness and exact colour values.
This is a non-official visual demo for prospective client review. References remain property of their respective owners.

## Model parameters (scripts/build_wanaka.py)
| Parameter | Value | Status |
|---|---|---|
| Outer diameter (rib crests) | 365 mm | verified (bbox check on export) |
| Height | 120 mm | verified |
| Flute count | 32 | estimated (photo 01, central pitch ≈ 0.097 × diameter) |
| Flute depth (crest → groove floor) | 6 mm | estimated |
| Rib width / groove width | 86 % / 14 % of pitch | estimated |
| Rib edge rounding | 24 % of rib width | estimated |
| Arch apex height / rim band | z = 107 mm (≈ 13 mm band, flush within 0.6 mm of crests) | estimated |
| Rim top width, edge radii | 15 mm, 3 / 2.5 mm | estimated |
| Inner wall, bowl curve, floor | ~6° taper, Bézier blend, floor z = 24 mm sloping 3° to drain | estimated |
| Drain hole / brass waste | Ø 70 mm hole, Ø 76 mm flange, Ø 52 mm cap, champagne brass | estimated (standard waste size) |
| Wall / floor thickness | ≈ 15 mm rim, ≈ 21 mm floor | estimated |
| Colours | sampled from references/05_colour_swatches.jpg | approximate (maker says real colours deviate) |

## Commands
- `npm run model` — rebuild `public/models/wanaka.glb` (Blender 5.2, Draco, ~270 KiB, ~207k tris) and `build/wanaka.blend`.
- `npm run compare` — Cycles renders vs reference photos into `build/renders/cmp_*.jpg`.
- `npm run dev` / `npm run build && npm start` — configurator on http://localhost:3000.

## Known gaps
- Rim band still reads slightly more like a separate lip than the photos; the real piece has softer arch-to-band blending.
- Concrete surface is procedural (canvas noise) — no scanned texture; real mottling/pin-holes differ per piece.
- Blender comparison renders use a flat wall, not the plywood backdrop; lens/camera were matched by eye.
