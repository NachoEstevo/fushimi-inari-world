# Light between the Senbon gates

At the fork, watch the bands of sun travel across the staggered stones as you walk. On the inside of the bend, the gaps between the posts narrow. Turn towards a lantern at night to see the amber light on the gravel and on the timber above it. The two arms have separate light maps, including their outer shoulders.

## Place and interpretation

The [shrine's map](https://inari.jp/trip/map01/) identifies the paired paths between the main grounds and Okusha. The positions and wear of the 415 modelled gates, the eight lanterns, dates and vegetation are an artistic reconstruction. They are unsuitable for counting real gates or identifying individual patrons.

[A torii maker's explanation](https://ameblo.jp/hasegawa-torii/entry-10897300628.html) distinguishes the two approach characters 奉 and 納 from the date and dedication on the other side. At the fork the first three heavier gates on each arm carry that short pair on approach. Inside the narrow corridor the viewer retains full-height writing in both directions for legibility, a deliberate departure from the usual orientation. The collective names are generic. On the mountain the orientation follows the climb, informed by [photographs of the ascent](https://livingkyo.com/2699/).

## What the browser reads

Both quality settings use the same three WebP textures in `fushimi_inari/assets/textures/senbon/`. Together they weigh 695,486 bytes before decoding. All three hold numeric data. They bypass sRGB conversion.

| File | Dimensions | Interpretation |
| --- | --- | --- |
| `paving-v1.webp` | 4096 × 192 | The second UV set follows each curved path over an 86 m chart with a 2.24 m span. The extra width pads mip levels on the gravel. Individual stone tones follow the stagger of the courses. |
| `timber-v1.webp` | 1024 × 448 | A 32 × 28 tile per gate, with 16 × 24 samples around each post and four 32-sample profiles around the crossbar. Sampling stays within the tile at every distance. |
| `cedar-v1.webp` | 384 × 896 | Periodic grain around knots, patches of worn paint and rain streaks. Variations in the position of the grain leave the lettering, joints and lighting in place. The larger mountain gates reuse this texture under a denser coat of vermilion. |

In the first two maps, red stores ambient visibility, green and blue store direct visibility for daytime and sunset, and alpha encodes light from the lanterns in its upper half. The solver traces 80 hemisphere directions and 12 samples across each of two solar discs. It uses the actual transformed posts and trimmed headers. Leaf gaps, colour reflected by the red posts and warm spill are estimates. Dynamic shadows and nearby point lights still respond to moving visitors.

Paving and timber use separate uniforms for day, dusk and the lamps. A time change updates these values without allocating lights per gate or rebaking anything. The paper lanterns darken under the cap and along the ironwork. Missing files fall back independently to the shared path materials or the original painted wood.

## Reproduction

From the repository root with dependencies installed, a C++17 compiler and `cwebp` available, run

```sh
node scripts/bake-senbon-wood.mjs
node scripts/bake-senbon-light.mjs
node --no-warnings --loader ./scripts/webgpu-test-loader.mjs --test fushimi_inari/integrated-world/senbon*.test.mjs fushimi_inari/integrated-world/torii-inscriptions.test.mjs
```

Regenerate both light textures when the gate layout, lantern placement, paving, trim or sun directions change. Only the wood generator depends on the procedural grain design. Check both paths from the fork, the first bend and the return view in daylight, sunset and night. The contact shadows should stay attached when switching between the standard palette and Aozora.
