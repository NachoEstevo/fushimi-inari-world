# North court behind the shrine reception

These additions follow four OpenStreetMap footprints in the repository’s October 2026 extract. Each ground-level wall and its collision box follow a registered edge. Changes in source alignment, missing access data and conflicting owners leave the corresponding shell to the existing fallback.

## Evidence and limits

- [June 2012 north-court view](../fushimi_inari/outputs/r49/north-close.png) and [VIRTUAL KYOTO at 10:24](https://www.youtube.com/watch?v=pzqrZKD0eR8&t=624s) show the timber row, an open display at its eastern end, a gap, closed wooden shutters and an upper screen. The display sits inside the existing end bay of way 305214356. Way 305214357 retains its long irregular rear outline beneath a simple cap. Its visible roof and blind heights are inferred.
- [The photograph north of the main hall in Goriluckey’s guide](https://www.goriluckey.com/archives/20151216_fushimiinarinotoilemap.html) shows the pale fabric canopy and hanging goods beside a dark tiled washroom, a central vent, two wall lamps and a tiled roof above a timber entrance on the right. These correspond to ways 305214370, 305214361 and the mapped office annex 社務所分室 on 1263632487. The goods and bay counts are illustrative. The washroom model ends at the vestibule. The decorative fixtures add no lights.
- [Mokuei’s construction record](https://www.mokuei.co.jp/down/public017.pdf) shows the curved gable, natural wood, pale panels, shallow approach and red mat. The canopy is attributed to the opening on way 305214358 where path 105449689 ends. The existing large office shell and opening remain. The screen 4.3 m behind the path end, short side returns, top fittings and sill depth are plausible details of the entrance. The private interior has no surveyed layout. The mat and screen sit beyond the supported walking area.

## Grade and access

The terrain change is confined to the two stepped storefront shoulders and an inferred 0.76 m rise to the central stall. The surrounding relief returns inside the rear footings or before the branch to the washroom. Existing stair approaches retain their falloff. The gravel finish reuses the terrain layer with a separate colour weight so that the public-walk mask stays unchanged.

The width of each terminal footway is retained at 105449689 and 1133052425. Path 105449712 remains continuous past both shop fronts. Tests check collisions at 5 cm intervals, sight lines across the terminal paths, registration, grade limits and static batching. Run `node --loader ./scripts/webgpu-test-loader.mjs --test fushimi_inari/integrated-world/north-court-annexes.test.mjs`.

The six meshes share the existing [merchant sheet](keihan-merchants.md). In the isolated static batching check they form one opaque sector with 4,492 triangles. This figure includes the new architecture and the two display and portal additions. It excludes the displaced generic shells and the surrounding precinct.
