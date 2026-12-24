# R28 — Station dado, cabin arrival, street surfaces and shrine survey status

## Keihan platform wall

- The previous wall albedo read as a uniform noise. It is replaced by a dressed-stone dado: four unequal courses below 1.08 m (`STATION_DADO_COURSES`), seeded stones from 0.38 to 0.86 m long, 6 mm joints, 9 mm arrises, a per-stone tone, and wet grit near the floor. Above it are painted panels with 0.8 m seams, a rail at 2.04 m, and a cap over the dado.
- Both tiers use 512 px for the wall, with a tangent-free normal map. The material adds one texture (6 → 7). The dado's stone, course heights and panel rhythm are interpretive: published sources on the 2017 renovation (fushimiinari-guide.com, trafficnews) describe the transoms and fox motif, not the platform dado.

## Arrival inside the Keihan 13000 car

- The arrival now starts standing in the aisle, at eye height (1.62 m). It has speed-scaled sway while running and decelerating, then a short walk to the door during the stop. Reduced motion keeps the previous static framing.
- Above each door of the selected car, a next-stop display reads 次は 伏見稲荷 / Next Fushimi-inari with the KH34 station number. It is one merged batch, with a 30 mm standoff from its bezel. Its typography and layout are interpretive, not a copy of Keihan's LCD artwork.
- Three standing passengers use the existing visitor models and wardrobe. They stay clear of the doorway, the arrival walk and the return-boarding path, are hidden beyond 70 m, and animate at about 30 Hz.

## Shop streets and tea houses

- `street-facade-detail.mjs` converts the static architecture materials in the shop streets (Urasandō, Inari-shinmichi approach, Keihan neighbourhood, Hommachi lanes, Yotsutsuji and Mitsutsuji tea houses, Takeya, Okusha frontage and Suehiro-ya). One shared 512² texture, projected in world space, adds board seams and grain to timber, mottling to plaster, flecks to granite and ribs to painted metal. The finish is chosen per fragment from the surface's own colour, and the bump is screen-space.
- No extra draw calls or UV channels. 48 materials are converted.
- Excluded: people, goods, signs, cloth, machines, water, and anything named glass, glaz, window, pane or mirror, as well as transparent, transmissive or glossy materials. Windows must read as glass, and their treatment belongs to a separate glazing pass.
- The detail is generic. It does not claim the finish of any individual building.

## Shrines: survey status, not built

- Tanaka-sha shinseki on Kōjin-mine: OSM way/626313682 (`田中社 権田夫大神`, building=shrine, about 4.2 × 3.8 m; source "Bing; survey") sits 22.7 m from Okumura-tei. https://inari.jp/en/map/spot_17/ and https://inari.jp/trip/map01/ give the deity (Gondayū-ōkami), the fire-festival date (13 November), and the view over central and northern Kyoto behind the site. Neither page describes its structures.
- Neagari-no-matsu: OSM node/9664306032 (natural=tree) lies under a mapped roof, way/305214603 (about 3.5 × 4.8 m), with wayside shrines 7.8 m and 17.2 m away. Neither inari.jp nor Japanese Wikipedia mentions it.
- Following the rule in `yakuriki-trail-context.mjs`, neither form is modelled until photographic survey references are available. Yakuriki, Ishii and Oseki remain omitted for the same reason.

## Checks

- `npm test`: WebGPU run with 0 failures (six tests skip). Historical WebGL and static-packaging runs pass.
- Browser frame audit (Normal, 8 s each, refresh-capped at 120 Hz): Urasandō p95 9.2 ms; Inari-shinmichi bridge p95 9.3 ms, worst 25 ms (one stall); Hommachi market end p95 9.0 ms.

## Shrine model maps and the KTX2 trial

- The four shrine GLBs reference twelve shared PNG maps. Refinement replaces the gold, granite and vermilion exported materials with the shared world materials on every mesh, so nine of those maps were downloaded and decoded without being drawn. `shared-precinct-images.mjs` now drops them before parsing. Only the three bark-roof maps load, which saves about 4.1 MB of downloads. A test fails if any refined building still draws one of the replaced materials.
- KTX2 (UASTC, `basis_universal` 2.50) was approved, built and measured at the Rōmon, then taken out. It lowered GPU texture memory from 380.9 to 376.1 MiB, and saved about 0.4 MB of download after counting the 0.57 MB transcoder. Fine-grained normal maps dropped to 27–32 dB PSNR, and the 1024 px facade atlas grew from 123 to 812 KB. Much of the texture memory here is canvas-drawn signs, render targets and the shadow map, which KTX2 files cannot reduce.
