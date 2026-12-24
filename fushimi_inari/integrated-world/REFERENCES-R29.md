# R29 — Light under roofs, warm dusk, lit counters

## What changed

The sky used to reach every surface equally. Ceilings, eaves and halls were as bright as open ground, the day shade was almost as bright as the sun, and at night only the three nearest lamps lit anything. The sun, the fill, the shade and the lamps are now separate decisions for each mode.

| | Before | Now |
|---|---|---|
| Sky under roofs and crowns | Same as outdoors | Reduced by a baked cover map |
| Day, sun / fill | 2.005 / 1.495 | 2.55 / 1.16. Sunlit paving stays below the energy limit in the test |
| Sunset, sun / fill | 2.5 / 1.06, even mauve | 2.5 / 0.84, plus a warm lobe from the side of the sun |
| Night, moon / fill | 0.39 / 0.735 | 0.52 / 0.68 |
| Lamps at dusk and night | Three live lights | The same three, plus a field of small warm pools from lamps already in the model |
| Shadow edge radius | 0.78 in all modes | 1.1 by day, 1.9 at sunset and night |

Exposure (1 / 1.15 / 1.45), Neutral tone mapping, sun directions, distance fog and aerial perspective are unchanged. They were reviewed and already agreed with the sky. The Senbon bakes depend on those sun directions.

## Sources and interpretation

- The cover map comes from this model's own roofs, gates and trees. It adds no building, tree or object. Leaves count for up to 60% of a solid roof, an artistic choice.
- Lamps come from the emitters the model already had. The open counters in Urasandō also give light: their open bays come from the videos listed in `keihan-urasando.mjs`, but light under the awning is inferred. Closed shutters stay dark.
- Colours, strengths and lamp reach were chosen by eye. They are not photometric measurements of the site.

## How it works

- `sky-cover-v1.gz` holds cover height and share on a 1680 × 800 grid at 1 m. `sky-cover.mjs` reads it and paints the lamps into the two free channels.
- `sky-fill-light.mjs` replaces the hemisphere light. It applies the map to ambient and environment light for lit materials, so materials did not need editing.
- The Senbon paving and Keihan platform already have their own light bakes. They carry `userData.skyCoverBaked` and skip the map, so shade is not counted twice.
- If the file fails to load, the scene keeps an ordinary even fill. `?skyCover=0` shows that state.

## Cost

- 793 KB transferred, 10.75 MB of GPU texture, one filtered texture read per lit pixel.
- No added draw call, live light, shadow map or render pass. At the same view and shadow phase, Urasandō stays at 205 calls and Okusha at 181 (night, Normal).
- Urasandō at night, Normal, alternating with the previous build: submit-to-GPU-done lower quartile 4.8–5.0 ms now and 4.9–5.0 ms before; medians 5.4–5.8 and 5.2–5.8 ms. The first warm-up sample is excluded. Per-pass GPU timestamps returned no samples in the test browser.
- Load with cold shaders: 52 s now and 55 s before, one pair, on a busy computer.

## Measured result

Mean display luminance (0–255) and mean red minus blue, from the same cameras in Normal. No sampled pixel was clipped to white.

| View | Mode | Luminance | Red − blue |
|---|---|---|---|
| Okusha hall | Day | 74.6 → 58.7 | 66.0 → 64.0 |
| Okusha hall | Sunset | 72.6 → 57.7 | 84.4 → 90.6 |
| Okusha hall | Night | 44.5 → 31.3 | 25.4 → 20.4 |
| Urasandō | Day | 103.5 → 97.3 | 15.1 → 18.4 |
| Urasandō | Sunset | 82.9 → 78.8 | 46.5 → 60.1 |
| Urasandō | Night | 50.8 → 50.7 | −11.5 → 0.9 |
| Yotsutsuji | Night | 32.9 → 33.0 | −24.5 → −20.0 |

The Senbon tunnel changes least, because its own bake already did this work.

## Rebake after moving roofs, gates or trees

1. Open `?audit=1&skyCoverBake=1` and enter the walk.
2. Visit the whole route, running `__skyCoverBake.collect()` in the console at each stop once the place has loaded. Only visible geometry is recorded.
3. Run this in the console, then replace `sky-cover-v1.gz` with the download:

```js
const packed = new Blob([__skyCoverBake.finish()]).stream().pipeThrough(new CompressionStream('gzip'));
Object.assign(document.createElement('a'), {href: URL.createObjectURL(await new Response(packed).blob()), download: 'sky-cover-v1.gz'}).click();
```

The shipped file came from 64 stops. Small facade details do not need a rebake.

## Limits

- One cover height is stored per square metre. Stacked roofs or floors share it, and a wall thinner than a metre can leak a little shade or lamp light.
- The lamp field has no shadows. It is kept short and weak for that reason.
- Checked in the desktop app's browser only, in Normal and High with WebGPU and once in Normal with the WebGL 2 fallback. Physical phones, Safari and Firefox were not tested.

## Counters by day

The table above describes the first version, where no lamp lit anything by day. Shop interiors read as closed, so staffed counters (the shrine reception and every street vendor) now keep their lamps on all day. The lamp field is repainted only when the lighting mode changes. All other lamps still wait for sunset. This is a design choice, not a measurement of the real shops.
