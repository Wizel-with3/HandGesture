You are a senior Three.js developer. I am attaching `index.html` (a hand-gesture 3D hologram app) and `space-data.js` (`SPACE_DATA`: 24 objects, namely the Sun, 8 planets, 6 dwarf planets and 9 moons).

## Goal
Expand the existing Solar System hologram (`DEVICES.solar` in `index.html`) so it shows all 24 objects using this data.

## Before coding
Read how `index.html` builds parts (`DEVICES`, `createCgiPart`, `buildStarkCgiPreset`), shows information (`INFO`, `pickPart`, `closeInfo`), and handles selection and gestures. Follow the existing structure and visual style.

## Requirements
1. Overview: the Sun, planets and dwarf planets orbit the centre; each moon orbits its parent (`isMoonOf`). Use `orreryR`, `orrerySpeed`, `colorMain`, `colorRim`, `shapeScale`, `tiltDeg` and `surfaceStyle`. Compress sizes and distances so everything is visible and selectable by hand, and say on screen that it is not to scale.
2. Detail view: selecting an object opens a large hologram of it with its internal layers as nested, cut-away shells. `rFrac` is the outer radius of each layer as a fraction of the object. The existing explode gesture must separate the layers. Provide a clear way back to the overview.
3. Sedna has no layers: show it as a plain body marked "internal structure unknown". Do not invent layers.
4. Info box: show name (Myanmar and English), summary, main physical values, confidence label and source. Selecting a layer shows its depth, state, composition, temperature, pressure and description. Adapt the hardware-oriented labels of the current info box to these fields.
5. Performance: keep it smooth on a phone. Use procedural materials only, no external images, and reuse geometry.
6. Do not break the existing Computer and Machines presets, hand gestures, 3-second dwell selection, or sliders.

## Data rules
- Use values exactly as given. Do not add, round or "correct" numbers.
- Keep every "confirmed" / "modelled" confidence label visible.
- Some values may be outdated (for example moon counts). List any you suspect at the end of your reply instead of changing them.

## Delivery
Return the complete updated `index.html` with the data embedded, then a short list of what you changed and how to test it.
