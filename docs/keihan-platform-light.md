# Under the roof at KH34

Walk out of the Keihan train, follow the yellow strip to the gates and turn back at the ramp. Try **T** on the platform and in the carriage. The sun moves behind the roof, the window frames cast shadows through the glass, and the pools of light stay under the fittings. Both Normal and High use the same station geometry and indirect lighting.

## What informed the reconstruction

- [Keihan's photographs](https://www.keihan.co.jp/location/traffic/02.html) and [the 2017 renovation](https://www.keihan.co.jp/corporate/info/release/assets/pdf/2017-06-28_fushimiinari.pdf) inform the red bays, white fox motifs, dado and dark green trim.
- [The view across the tracks](https://note.com/newdays_auroras/n/n82f34b5389ee) and [the approach to the ramp](https://youtu.be/K0UC5GkHbaU?t=39) inform the gap between trains and columns, suspended signs, ticket barriers and tactile paving. The [operator's diagram](https://www.keihan.co.jp/travel/en/pdf/trains/information-for-travelers/Fushimi-inari.pdf) fixes the platform directions.
- [Norio's Kōenji demo](https://norio.github.io/tokyo-platform/) suggested studying how covered and exposed spaces read from the same camera as the light changes. All models, prints, floor markings, lighting maps and transitions here are specific to this scene.

Dimensions, poster art, lights, boarding positions and the service display are interpretive. Columns follow the in-world wall angle and clear the train doors. The tactile strip joins the ramp grooves at their exact transverse positions. The plate on the opposite side and the west gate are visual context. See [the crossing notes](keihan-crossing.md) for the limits of the walk.

## Build and cost

The floor on each side, wall and ramp share four UV1 charts. UV0 stays available for metric material repeats. A 640 × 1392 visibility field modulates ambient light. A 320 × 696 RGB field adds light from ceiling fixtures, signs and vending machines. The sum transfers 27,486 bytes as WebP. Both maps are linear. If either request fails, the material keeps its ordinary lighting. No additional live light, shadow map, draw call or frame pass is required for these two fields.

The full arriving train, rails and base station use 29,992 triangles across 46 meshes. Nearby fittings add 10,970 triangles in seven meshes with a shared print atlas. Physical warning studs and other optional details have separate visibility budgets. The geometry of the train and ticket flaps can move and is excluded from the bake. Daylight and moving shadows remain dynamic.

To regenerate after moving the station, use a C++17 compiler and cwebp on the development machine. From the repository root run

```sh
node --loader ./scripts/webgpu-test-loader.mjs scripts/bake-keihan-light.mjs
node --loader ./scripts/webgpu-test-loader.mjs --test fushimi_inari/integrated-world/keihan-*.test.mjs
```

The current bake uses 96 rays at each of 708,880 surface positions against 20,044 fixed triangles. The tests check sign visibility, post clearances, guide continuity, UVs, light gradients, moving glass, collision and mesh budgets. Review the arrival and return in both directions with the same camera after any structural change.
