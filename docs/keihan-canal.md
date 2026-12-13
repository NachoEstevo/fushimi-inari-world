# Kamo Canal at Inari

## Geometry and evidence

The [OpenStreetMap water polygon](https://www.openstreetmap.org/way/310960824) sets the two banks. The [node coordinates](https://api.openstreetmap.org/api/0.6/way/310960824/full.json) were projected at 34.96714° N, 135.77267° E, the origin in the repository. The 33 vertices cover approximately 775 m between the bend north of Yokonawa bridge and the far side of Fukakusa bridge. Cuts at either end are deliberate limits of this study. The southern end is beneath the deck. The level water surface is a visual estimate.

The local path data identify the crossing axes. [Kyoto Running’s canal route](https://kyotorunning.com/kamogawa-canal-running/) gives the order of the bridges. The local references for each span are as follows.

| Place | Evidence | Interpretation |
| --- | --- | --- |
| Yokonawa, way 223276673 | [Bridge photograph](https://commons.wikimedia.org/wiki/File%3AKamogawaunga-canal_yokonawa-hashi_Bridge.jpg) and [GSI aerial](https://maps.gsi.go.jp/#18/34.970192/135.77009/&base=seamlessphoto) | A narrow deck, offset central pier and metal rails. |
| Inari, way 105449702 | [Approach from Keihan](https://www.youtube.com/watch?v=pzqrZKD0eR8&t=218s), [local canal walk](https://norajirushi.hatenablog.com/entry/2025/10/25/075208) and [GSI aerial](https://maps.gsi.go.jp/#18/34.96790/135.77045/&base=seamlessphoto) | The original deck, pedestrian crossing and public approaches remain. The west green rail, dark maintenance ledge and conifers are visible along the water. |
| Susuhaki, way 1073484327 | [1925 bridge in the October 2025 walk](https://norajirushi.hatenablog.com/entry/2025/10/25/075208) and [GSI aerial](https://maps.gsi.go.jp/#18/34.96581/135.77043/&base=seamlessphoto) | Pale concrete posts with three horizontal bars. |
| Fukakusa, way 127324374 | [Agua’s photographs of the southern canal](https://agua.jpn.org/biwacanal/kamo2.html) and [GSI aerial](https://maps.gsi.go.jp/#18/34.96439/135.77043/&base=seamlessphoto) | Higher bridge, railway-side tree strip and front row of apartments at the east landing. |

The outer decks, abutments, guards, widths and spacing use visual estimates. They have no new walk surface. If any outer crossing loses its mapped registration the original 115 m channel remains in use. No broader public access is inferred from the bridge photographs.

## Buildings

The [Kyoto PLATEAU 2025 CityGML](https://www.geospatial.jp/ckan/dataset/plateau-26100-kyoto-shi-2025) building tiles 52353661 and 52353651 provide roof-edge outlines, storeys, building use and measured height where available. For each OSM polygon, a regular grid of 45 × 45 or 80 × 80 midpoint samples in the overlap of the two bounding rectangles estimates the common area. The best roof edge is kept if the intersection divided by the union reaches 0.45. This heuristic can associate two footprints with a single roof. The code stores registration corners and attributes, without importing the source surfaces.

The 111 lots in `keihan-canal-survey.mjs` include 87 height matches. The remaining sites use mapped heights and storeys where available, otherwise estimated storeys. A measured roof can include rooftop equipment. Exposed wall height is constrained by the number of levels, parapet and gable rise. The seven lots facing the east end of Fukakusa bridge include a weak match for way 795552417 which was discarded. The silhouettes, balcony divisions, window positions, rear facades and tree locations are interpretations. The [27 crossing lots](keihan-merchants.md) and [JR street facades](omotesando-approach.md) retain separate owners.

- The [Kyoto Shinkin Inari branch](https://map.kyoto-shinkin.co.jp/kyoto-shinkin/spot/detail?code=0078) identifies the bank. The applied sign on way 776268663 is generic lettering.
- The [salon register](https://biyoin.rootteam.co.jp/city/%E4%BA%AC%E9%83%BD%E5%B8%82%E4%BC%8F%E8%A6%8B%E5%8C%BA/) and local node 6633045988 identify Olive. The position falls about half a metre east of way 795552007. Its association with this projecting bay, the green fascia and the small bottle display are inferred.
- Way 626177628 retains an unlettered frontage. A [closure listing](https://map.yahoo.co.jp/v3/place/-FkAPdrRs5s) makes the current shop identity uncertain. No tenancy or opening-hours claim is made.

## Runtime and checks

The [October 2025 bridge view](https://norajirushi.hatenablog.com/entry/2025/10/25/075208), [Eddie Lee’s February 2024 panorama](https://www.google.com/maps/@34.9679319,135.7702472,3a,87y,178h,74t/data=!3m5!1e1!3m3!1sCIHM0ogKEICAgIDdrI_H6wE!2e10!3e11) and [Mollysun K’s 2019 bank view](https://www.google.com/maps/@34.9680968,135.770138,3a,87y,143h,76t/data=!3m5!1e1!3m3!1sCIHM0ogKEICAgIDUhr_QGg!2e10!3e11) show different bank profiles, a dark wet toe and low growth beside the railway. The panorama headings were checked against the houses on the west and tracks on the east. Cross sections, plant placement, colours and current speed are estimates. The [city’s description](https://www.city.kyoto.lg.jp/suido/page/0000007477.html) supports a downstream direction toward Fushimi.

One horizontal 210-triangle water surface remains at the existing level. Two moving wave gradients perturb its normal. Reflected rays sample an approximate elevation of the appropriate bank. The profile uses local lots, measured heights where available and the positions of the tree and shrub groups. The central bridge is intersected separately to preserve the open span, deck slope and red rails. Moving trains, visitors and individual shop signs are omitted from this approximation. There is no additional rendering pass or scene capture.

The existing water clock advances at half speed during Zen interactions and holds its phase under reduced motion. The material follows day, golden-hour and night lighting. Water texture reads stop at 150 m. A separate 135 m cutoff limits the wet masonry effect to the existing retaining faces. The three generated textures occupy 961,212 bytes including mip levels, before driver alignment. Geometry, shadow flags and floor registration for the main bridge are unchanged.

Six sectors contain 28,836 triangles for facades, guards, sloped maintenance ledges, trunks and shrub stems, plus 1,874 for utility lines. Six instance batches share the 177 needle sprays for 59 trees and 12 extra low crowns beside Inari Bridge. Together the crowns account for 27,216 triangles across the full reach. Each facade sector shares the street material. All crowns reuse the pine material and geometry. The counts precede runtime visibility changes.

Run `node --loader ./scripts/webgpu-test-loader.mjs --test fushimi_inari/integrated-world/keihan-{bridge,canal,canal-current,canal-houses}.test.mjs` in a shell with brace expansion. The fixtures test ownership, bridge and water registration, bounds, setback, terrain clipping, lighting, phase continuity, shader limits, curved rail clearances and the public crossing.
