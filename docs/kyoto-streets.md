# The streets behind the shop fronts

The detailed [Hommachi](hommachi-north.md) and [Keihan](keihan-merchants.md) buildings keep their own meshes. The rest of the town uses the public [OpenStreetMap](https://www.openstreetmap.org/copyright) rings in the local features snapshot. The viewer excludes buildings with a dedicated model before assigning the background finish.

## Surfaces

- A search in 32 m cells selects a street-facing edge. Doors require a wall at least 3.24 m wide with a road in front of it. Tunnels and bridges do not qualify. The smallest sheds, religious buildings and open roofs have a plain finish.
- Twenty original tiles share a 1024 × 1280 px sheet. The last row adds urban facades for central Kyoto. Timber screens, shutters, light rendered walls and tiled roofs are estimates. The alpha channel records the windows that can glow. The homes that light up are stable across reloads. The materials use the same derivatives on both sides of a tile seam.
- A 32-bit vertex attribute carries tint and sheet position. Flat faces use the geometric normal. Relative to an extrusion with separate colour, position, normal and texture buffers, the same set of 9,835 source rings uses 5.83 MB instead of 10.69 MB after indexing and vertex packing. This comparison includes all rings before dedicated models are filtered out.
- One byte per square metre encodes paving and the shadow at the foot of a wall. The 1024 × 2460 strip falls off at the edge of the settlement. The core approaches retain their finer ground mask. The single-channel field does not change the floor the camera walks on.

Regenerate the painted sheet with `node scripts/bake-kyoto-walls.mjs` (requires cwebp) and the ground field with `node scripts/bake-kyoto-aprons.mjs`. No part of a panorama or a reference photograph is in either asset.

## On the horizon

The [Geospatial Information Authority of Japan](https://maps.gsi.go.jp/development/demtile.html) elevation tiles supply two layers of distant hills. 国土地理院 標高タイルを加工して作成。 From an eye 37 m above sea level near Hommachi, sample each of 1024 bearings out to 21.6 km. The inner contour starts at 3.8 km. The outer contour starts at 10.35 km. Angles include approximate Earth curvature. Each height is stored to a quarter pixel on the 2048 px sky.

The silhouettes are fixed on the sky, behind the nearer [moving ridge](jr-nara-approach.md) and the separate panorama at Yotsutsuji. These are distant scenery as viewed from the lowland. They have no near parallax or per-frame painting. Changing time or palette also changes both layers of haze.

Rebuild the two outlines with `node fushimi_inari/scripts/build-kyoto-skyline.mjs CACHE --fetch`. The source is the GSI `dem` text grid at zoom 11, tiles 1794–1797 by 810–813. Once populated, omit `--fetch` for an offline run.
