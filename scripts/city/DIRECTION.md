# City story: direction

What `scene.py` is trying to make. Change the timing here and in `CityStory.tsx` together.

## Prompt

> Late afternoon over the real centre of Tirana, half way between a model and a photograph, wearing
> Vitalis's own colours. Plaster buildings in paper white and mint with rows of dark windows, roofs in
> logo teal, deep green and slate; streets of dark green asphalt with parked cars, teal pavement,
> patchy park grass, trees with trunks and lumpy crowns, the Lana a dark ribbon. A low warm sun from
> the west-south-west throws long shadows, a mint sky fills them with green rather than blue; a light
> tilt-shift keeps the story sharp and the city's edge melts into the page's deep green. One continuous, unhurried camera move: a high establishing view that sinks and arcs
> toward the National Gallery. The story stays graphic, like a map laid over the city: a single
> precise red beacon marks the person who collapsed; a white line of light draws in from the
> south-east as the nearest responder runs to her; an amber line detours past the defibrillator on
> Skanderbeg Square and arrives second. Calm, capable, close. No sirens, no neon, no drama: red only
> for the SOS.

## Script

96 frames, scrubbed by scroll. Action sits right of centre (text column on the left).

| Frames | Page beat | Picture |
|---|---|---|
| 1–12 | Hero: "Help that lives on your street." | High, wide, slow drift over the whole centre in warm light. Nothing has happened yet. |
| 12–28 | Someone collapses by the National Gallery. | Camera starts sinking and arcing in. At 14 a red pin pops up by the Gallery, a soft red beam rises and pulse rings start on the ground. |
| 28–48 | The nearest responder is already moving. | A white line of light draws in along real streets, a glowing runner at its head lighting the road around it. |
| 48–78 | A second runner brings the defibrillator. | An amber defibrillator marker rises on Skanderbeg Square (44–50); the amber runner's line reaches it, then turns toward the patient. |
| 78–96 | Help arrives first. The crew gets a handover. | Camera settles low over the Gallery; white arrives (66), amber arrives (88), pulses keep a calm rhythm. |

## Look rules

- Real materials, simple shapes, brand hues: every surface is a green, teal, mint or white from the
  Vitalis palette. No photo textures, no fake detail, no colour that competes with the SOS red.
- The page's later sections reuse the same model from other cameras (`--stills`: a map view, the
  defibrillator up close, the whole centre). Same light, same palette.
- AgX tone mapping so sunlit walls hold detail instead of clipping white.
- The city fades to transparent at its edge; `encode.py` lays it on the exact page colour, so it never
  shows a hard disc.
- Red, white and amber light belongs to the story only.
