# Assets to supply

Everything below is optional for the site to build, but each one makes it better.
Export photos as **WebP** (quality ~80) at the exact pixel sizes given, so the free
plan's image optimizer has very little work to do. Use lowercase file names with
hyphens, exactly as written.

After adding a file, reference it in the `data/` file noted in the last column.

## Portrait

| File | Size | Used for | Reference in |
| --- | --- | --- | --- |
| `public/images/manit-dangal.webp` | 1200 × 1500 (4:5) | About page, Person schema | `site.portrait` in `data/site.ts` |

## Project photos

Landscape, 1600 × 1200 (4:3), under ~250 KB each. Two to four per project.
List each in that project's `images` array in `data/projects.ts` with `width: 1600`,
`height: 1200` and a specific `alt` (what is in the photo, not "project photo").

| File | What to shoot |
| --- | --- |
| `public/images/projects/prism-01.webp` | The LED prism lit, in a dark room, straight on |
| `public/images/projects/prism-02.webp` | Close-up of the LEDs / diffuser |
| `public/images/projects/prism-03.webp` | The back: controller and wiring |
| `public/images/projects/pump-01.webp` | The full pump controller (ESP32, SIM800L, relay) |
| `public/images/projects/pump-02.webp` | A phone showing the `PUMP ON` SMS and the reply |
| `public/images/projects/pump-03.webp` | Soil moisture sensor in soil / the pump running |
| `public/images/projects/bus-01.webp` | The robotic car prototype, three-quarter view |
| `public/images/projects/bus-02.webp` | Close-up of ESP32 + GPS + SIM800L + ultrasonic sensors |
| `public/images/projects/bus-03.webp` | The rescue dashboard with the Google Maps pin (screenshot) |

Circuit or wiring diagrams, if you have them: export as SVG or 1600-wide WebP,
named `<project>-circuit.webp`, and add them to `images` like any photo.

## Clips

| File | Size | Reference in |
| --- | --- | --- |
| `public/images/clips/clip-01.webp` … `clip-06.webp` | 540 × 960 (9:16), under ~80 KB | `clips` in `data/clipping.ts` |

One poster frame per clip (a screenshot of the strongest frame is fine), plus the
link to the clip on TikTok / Shorts / Reels. Clips link out; no video is hosted or
auto-loaded on the site.

Also needed in `data/clipping.ts`: total views, views per platform, and any creators
or clients you have clipped for.

## For the 3D stages (2 and 3) — nothing required yet

The plan is to build the prism, circuit board, farm, mountain road and phone wall
from procedural geometry, so no purchased models are needed. Optional extras that
would raise realism, if you want to supply them:

| File | Spec | Used for |
| --- | --- | --- |
| `public/hdri/space.hdr` | 1k equirectangular HDR, under 1.5 MB | Prism reflections/refraction |
| `public/models/esp32.glb` | glTF binary, Draco or Meshopt compressed, under 400 KB | Circuit board world |
| `public/models/bus.glb` | same, under 600 KB | Mountain road world |
| `public/video/clip-01.mp4` … `clip-06.mp4` | 360 × 640, H.264, 4–6 s, muted, under 400 KB each | Phone wall screens |
| `public/images/hero-fallback.webp` | 1920 × 1080, under 200 KB | Not needed: the SVG prism already serves as the static fallback |

Only use models and HDRIs you have the right to publish (CC0 sources such as Poly
Haven are safe).
