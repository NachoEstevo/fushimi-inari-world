# Hommachi north of the crossing

Leave the [Keihan approach](keihan-merchants.md) at the bank junction. Follow the paired lamps north along [Hommachi-dōri](https://www.openstreetmap.org/way/57832384). The shop fronts occupy about 135 m between the corner textile shop and the small crossroads beyond the tea merchant. This is a side trip. The [JR station](jr-nara-approach.md) and the shrine lie in the other direction.

## The street at eye level

The [walk north from the junction](https://www.youtube.com/watch?v=a_-ufM9-wIo&t=357s) establishes the cross streets, the white lane edges, the diamonds, the suspended signs and how much of the second storey is visible beneath the wires. The order of the shops and their orientation matter most at the walking camera height. The scene combines references from different years.

| Look for | Visual evidence | Interpretation |
| --- | --- | --- |
| Inari Futaba on the west side | [Souda Kyoto's shop photographs](https://souda-kyoto.jp/blog/01225.html) show the low eaves, red characters, display and sweets. | The shop window has a separate reflection layer. Trays, individual sweets and cards sit behind it. |
| Shichimi, then the sweet potato shop | [Okumura's location map](https://www.shichimi.net/map.html) and the same street photographs show two different roof lines and the side-by-side shop fronts. | The red chilli bunches, stock, packets, fabric and awnings are individually drawn or modelled. |
| Ōtani tea shop | [Inari merchants' association](https://inari-kyoto.com/ohtani) and the [city guide](https://ja.kyoto.travel/tourism/single01.php?category_id=4&tourism_id=2633) identify the shop. | A blue awning, paper labels, tea tins and the counter identify this stop. The people and conversation are fictional. |
| Offices, houses and side streets | The [Sugita office](https://www.kyo.or.jp/kyoto/senmonka/specialist/d095365.html), [Hashimoto storefront](https://www.zekkeikana.com/kyoto/komichi/fushimi_kaido/fushimi_kaido11.html) and the northbound walk inform the signs and window spacing. | Recesses, garage contents, parked vehicles, machines, lighting and wall finishes are estimates. |

Signs and displays are original artwork. The viewer does not embed video frames, photographs or map panoramas. The scene represents a walk along a public street. Hours, prices and current occupancy may differ.

At the side street, the small [Kyoto Shinkin branch](https://map.kyoto-shinkin.co.jp/kyoto-shinkin/spot/detail?code=0078) on the west and [Kyoto Chuo Shinkin](https://pkg.navitime.co.jp/kyoto-chushin/spot/detail?code=0000000239) to the east have different signs. The location given by Chuo Shinkin falls inside way 223970411. The vertical lettering faces the approach from the tea shop.

## Footprints and elevations

Building outlines are adapted from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The scene reuses 25 mapped buildings. Six of these previously belonged to the canal scenery. Each footprint is built once. On ways 768795456, 768795459, 768795452, 776488804, 776487513 and 829085463 the two road-facing corners are set back to clear the street. The source records, road centreline and routing graph are unchanged.

Roof outlines and heights are adapted from [MLIT Project PLATEAU, Kyoto City 2025](https://www.geospatial.jp/ckan/dataset/plateau-26100-kyoto-shi-2025), CityGML building mesh `52353661`. Eleven envelopes use the vertical extent of a closely overlapping solid. Their OSM way IDs are 305218197, 305218191, 305218185, 829085428, 776488804, 829085460, 626177629, 829085464, 776268663, 223970411 and 829085510. Heights and pitches elsewhere are estimated. A sill or an eave can sit below the top of the envelope.

Two roof outlines fill omissions in the local OSM snapshot. The split in `9114e953-24ea-4f97-b1e2-2182b8b3c43c` separates a pale house from a timber shop. Both rectangles stop short of the common rear and the adjoining parcel. The narrow workshop uses `e94d4766-4efe-4946-adc9-bedf7932d2ef`. Either infill drops out if a mapped building overlaps its space or the flanking parcels no longer match.

## North to Tanka

Select **Routes** and the Hommachi itinerary from Keihan. Its 495 m walk turns at the bank. Open the map and use the arrows, the stop list, the slider or a point on the route to see where each stop sits. The marker is independent of the walking camera. Tanka and its painted figures are described [separately](hommachi-tanka.md). The summit loop remains the initial itinerary.

Beyond the two banks, 20 more OSM buildings lead past the district boundary. The two [street photographs](https://kyoto1966.blog.fc2.com/blog-entry-145.html) and [continuation north](https://kyoto1966.blog.fc2.com/blog-entry-146.html) from 2013 inform the wine-red Inari Han’eikai signs, the transverse red paving and the striped barber pole. The pole is on the west corner, way 776271273. The small cigarette kiosk is on the east, way 829085539. Historical details can differ from today's street. The open workshop across from the kiln, its stock and the exact utility and parking arrangements are interpretive.

The local height above the apron follows the corresponding PLATEAU envelope for ways 829085587, 829085586, 829085534, 829085535, 829085585, 829085584, 829085568, 829085539, 776271273, 829085571, 718055802 and 626177627. At the barber the frontage is set back to leave the carriageway clear. A shuttered annex uses only the empty strip north of Tanka under roof `4676fcc4-1208-402c-b43e-54aab7f27c71`. A new mapped footprint there suppresses it.

The paired globe lamps end at the T junction. The lines and painted gutters continue past the kiln to the next offset intersection, with separate openings for the side streets. Beyond the kiln, use the [background street finishes](kyoto-streets.md).

## Verification

The seven static batches for the frontage stay under 24,000 triangles. The people, parked vehicles, vending cabinets and shared road materials have separate owners. Three white machines each offer 18 buttons and a pickup tray. The pavement uses the same 25 cm sample spacing as the station approach. Extending the packed texture to the north preserves the scale of the aggregate.

The second block uses six near batches and a single, separately culled length of road. Its tests sample 13,550 points between the two gutters and check the transverse grades and parcel ownership. Run `node --no-warnings --loader ./scripts/webgpu-test-loader.mjs --test fushimi_inari/integrated-world/hommachi-*.test.mjs` to include the clay shop and boundary.

Run `node --no-warnings --loader ./scripts/webgpu-test-loader.mjs --test fushimi_inari/integrated-world/hommachi-shops.test.mjs fushimi_inari/integrated-world/street-finish.test.mjs` from the repository root. If the walls, parking or kerbs change, regenerate the street texture with `node scripts/bake-street-ground.mjs` and check the route in both directions.
