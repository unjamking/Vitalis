# The Tirana city story

The website's hero is real central Tirana (OpenStreetMap buildings, streets, parks and the Lana),
rendered in Blender as a 96-frame sequence the page plays as the visitor scrolls. The shot script and
the look it aims for are in [DIRECTION.md](DIRECTION.md). An SOS appears
by the National Gallery, a responder's route draws in from the east, and a second runner detours
past the defibrillator on Skanderbeg Square.

Regenerate it (Blender 5.x, Python 3 with Pillow):

```bash
scripts/city/fetch.sh /tmp/tirana-osm                                   # 1. download the map data
python3 scripts/city/prepare.py /tmp/tirana-osm /tmp/tirana-geo.json    # 2. local metres + street routes
blender -b -P scripts/city/scene.py -- /tmp/tirana-geo.json /tmp/tirana-frames            # 3. render (Cycles, ~1 h on a base M4)
blender -b -P scripts/city/scene.py -- /tmp/tirana-geo.json /tmp/stills --stills            # 3b. backdrops for the later sections (a few minutes)
blender -b -P scripts/city/devices.py -- /tmp/devices apps/landing/public  # 4. phone + watch product renders (real screens)
python3 scripts/city/encode.py /tmp/tirana-frames                       # 5. WebP frames, labels, product renders into apps/landing
```

Blender needs absolute paths for its arguments. Product renders read the screenshots in
`apps/landing/public/screens/{en,sq}/` (capture them with `LOCAL="lang=en" node scripts/screenshot.mjs …`)
and must sit in a `devices` folder next to the frames folder for `encode.py` to pick them up; the
section backdrops likewise in a `stills` folder next to it.

- `blender ... --test 1,48,96 --size 1000 --samples 24` renders a few frames for checking the look (~5 s each).
- Colours are the brand's. Frames render on transparency and `encode.py` lays them on `PAGE`, which must
  equal `page` in `apps/landing/tailwind.config.ts`, so the city fades seamlessly into the page.
- The story's timing (SOS at frame 14, responder 28→66, runner 44→88) is mirrored by `BEATS` and
  `LABEL_RANGE` in `apps/landing/src/home/CityStory.tsx`. Change both together.
- Map data © OpenStreetMap contributors (ODbL); the page credits it.
