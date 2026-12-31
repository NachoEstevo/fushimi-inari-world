# Kyoto north of Fushimi

The first extension covers 0.524 km² around Tōfukuji Station. The route starts on the Keihan Fushimi-Inari platform and follows the existing approach until the bank on Hommachi. From there the mapped street runs 1,840 m to the end of the itinerary. The station entrance is a short detour west at the marked crossing. The tracks, platforms and ticket hall are scenery.

The next 1,810 m connect Hommachi North to the Karasuma side of Kyoto Station. The itinerary follows 48 OpenStreetMap ways, including the south sidewalk across the Kamo. These first two districts occupy 40 cells of 256 × 256 m. The survey covers streets beyond the itinerary. Only some buildings have accessible interiors.

## Coverage

The northern Kyoto dataset now has **377 cells** covering **24.71 km²**, including the first 40 cells. The area is the sum of their footprints. It includes private buildings, water, railway yards and terrain outside the walking domain. Building counts are source candidates before streets are cleared and hand-built sites replace shells.

| District and source manifest | Cells | Buildings | Places to explore |
| --- | ---: | ---: | --- |
| [Hommachi](../fushimi_inari/geography/kyoto/north-source.json) | 8 | 1,983 | Tōfukuji Station approach |
| [Central](../fushimi_inari/geography/kyoto/central/source.json) | 32 | 5,562 | Shichijō, Kyoto Station, Hachijō, Higashi Hongan-ji, Shōsei-en, Sanjūsangen-dō |
| [West](../fushimi_inari/geography/kyoto/west/source.json) | 48 | 12,471 | Tō-ji, Nishi Hongan-ji, Umekōji and the railway museum |
| [Gojō](../fushimi_inari/geography/kyoto/gojo/source.json) | 56 | 15,823 | Gion, Kennin-ji, Nishiki, Shijō and Ponto-chō |
| [Higashiyama](../fushimi_inari/geography/kyoto/higashiyama/source.json) | 50 | 4,583 | Kiyomizu-dera, Kōdai-ji, Yasaka, Maruyama and Chion-in |
| [Sanjō](../fushimi_inari/geography/kyoto/sanjo/source.json) | 40 | 9,720 | Covered arcades, Museum of Kyoto, Takase Canal and Kamo bridges |
| [Nijō](../fushimi_inari/geography/kyoto/nijo/source.json) | 55 | 16,262 | Castle, JR station and Ōmiya tram stop |
| [Okazaki](../fushimi_inari/geography/kyoto/okazaki/source.json) | 40 | 6,217 | Heian Jingū, Keage Incline, Nanzen-ji and Suirokaku |
| [Gyoen and Demachi](../fushimi_inari/geography/kyoto/gyoen/source.json) | 48 | 7,539 | Kōjin crossing and the Kamo Delta |
| **Total** | **377** | **80,160** | |

The last district has survey coverage around the imperial grounds. Its detailed walks currently follow the river. Many museums and temple halls have exterior views only. Trains, trams, buses and taxis are scenery. Travel between stops uses the map.

## Walk or travel

In **Menu → Routes**, select **Keihan → Shichijō Station** to end on the east bank or **Keihan → Kyoto Station** to continue across the bridge. The second walk measures about 3.87 km. At the station, follow the yellow paving to Central Gate and walk west to the stairs. You can walk through the public hall and up to the upper terrace. The ticket gates and tower observatory are scenery. For the opposite exit, choose **Kyoto Station → Hachijō Exit** or the full **Keihan → Hachijō Exit** walk. The west stairs lead to the 2F North–South Passage. Look for the ekiben counter on the way to the south terrace. The B1 Karasuma Gallery is a separate walk.

**G**, the map's **Travel** button and **Menu → Travel** open the same 87 destinations in 12 areas. The Routes menu groups 87 Kyoto itineraries by departure, including four approaches from Fushimi. **Travel to the start** places you on the first segment, facing along the walk. The distances use the horizontal distance to the arrival point. The walking planner measures the street route. The traveler stays at the original location until the destination is ready. Cancel with the button or **Esc**. On a network failure, open Travel again to retry. Public travel leaves the diagnostic camera list and automatic route controls disabled.

The travel screen shows which part of the destination is loading. When visiting the shrine, the browser starts fetching nearby textures while it assembles the buildings. A paused trip can fetch up to four textures at once. Walking keeps the usual limit of two, and texture uploads remain at least 50 ms apart. Cancelling releases the traveler at the next safe point between batches. Shared downloads can finish and serve a later visit.

## What comes from the surveys

- [Kyoto City, Project PLATEAU FY2025](https://www.geospatial.jp/ckan/dataset/plateau-26100-kyoto-shi-2025) provides building geometry. The importer converts EPSG:6697 coordinates into the viewer's local metre grid. It uses height above the model's ground surface where possible, otherwise the vertical extent of the LOD1 solid.
- In the original district the loader keeps OSM outlines and explicit heights. It pairs a footprint with a single PLATEAU candidate at an intersection-over-union of at least 0.52. If two footprints claim one model, the better match wins. The normal scene applies 4,997 modeled heights after excluding hand-built and protected sites. Some rectangular buildings also get a pitched roof from the model.
- Around Tōfukuji the importer keeps 1,983 building candidates. The renderer leaves street centerlines and five platform canopies clear. That gives 1,839 buildings, including 1,837 with LOD2 roof data.
- The Shichijō and Kyoto Station cells contain 5,562 candidates, including 5,341 with roof triangles. Street access and the hand-built landmarks determine which shells remain visible. The offline generator places storefronts, lamps, trees and planters against the same streets and footprints. Shops, colors, station details, pedestrian activity and traffic are artistic interpretations.
- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supply street access, rail alignments, water and station polygons. The route along Hommachi connects four OSM ways. The next section follows [pinned junctions](../scripts/kyoto_central_walk.py) in either direction. The importer checks pedestrian access and flags changes to the bridge, indoor sections and direction restrictions. The Hommachi and Shichijō decks have explicit walking surfaces.
- [GSI Japan](https://maps.gsi.go.jp/development/demtile.html) supplies the 10 m terrain grid. The last row matches the original survey. Street triangles split along the grid and its diagonals so the rendered surface follows the walking height.

## Landmarks and materials

The five arches and parapets follow [Kyoto's bridge guide](https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000149/149842/hashishirube07.pdf). The street entrances use the [Keihan station plan](https://www.keihan.co.jp/traffic/station/assets/pdf/info/station-160.pdf). The ship-shaped float is an interpretation of the [Sujin community's festival display](https://sujin.jp/news/column/%E5%B4%87%E4%BB%81%E3%81%AE%E7%A5%AD%E5%9B%83%E5%AD%90-%E3%81%AA%E3%82%93%E3%81%A7%E3%82%82-q%EF%BC%86a/).

The [station's public spaces](https://www.kyoto-station-building.co.jp/service/square/), [venue manual](https://www.kyoto-station-building.co.jp/app/themes/kyoto-station-building/service/eventspace/pdf/manual.pdf) and [structural drawings](https://www.kanebako-se.co.jp/works/view/240) informed the glass grid, roof and stair geometry. The 171 steps rise 35 m from the fourth-floor square. An original illustration spans 125 illuminated risers. The [tower](https://www.kyoto-tower.jp/about/) and hotel share a profile with the reflection in the station windows. The glass and river sample projected silhouettes with view-dependent offsets. These approximations avoid extra scene renders and omit moving reflections.

The [JR West station plan](https://www.westjr.co.jp/global/en/timetable/pdf/station_kyoto.pdf) and [Hachijō plaza plan](https://www.city.kyoto.lg.jp/tokei/cmsfiles/contents/0000301/301545/kanseikinen.pdf) guide the passage and its public exits. The B1 gallery, 2F passage and stairs have separate walking surfaces. Travel remembers the floor even where two walks share map coordinates.

The west-side landmarks draw on the [Tō-ji guide](https://toji.or.jp/guide/gojunoto/) and [railway museum floor plan](https://www.kyotorailwaymuseum.jp/en/assets/pdf/floor-guide.pdf). For the eastern slopes see [Kiyomizu-dera](https://www.kiyomizudera.or.jp/map.php), [Kennin-ji](https://www.kenninji.jp/around/) and the [Nijō Castle grounds](https://nijo-jocastle.city.kyoto.lg.jp/wp-content/themes/nijojo/assets/pdf/castle_guide/map/guide_map2604.pdf) across town.

The [Sanjō Bridge renovation](https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000149/149842/hashishirube22.pdf), [stepping stones](https://www.pref.kyoto.jp/shinhakken/2407.html) and [Takase freight basin](https://www2.city.kyoto.lg.jp/somu/rekishi/fm/nenpyou/htmlsheet/toshi22.html) informed the river walks. Bridge decks and the lower banks have independent heights. Selected crossings have continuous walking support across the small gaps between stones.

## Loading and memory

The normal build ships the processed [data](../fushimi_inari/geography/kyoto/) locally. No CityGML, Overpass or tile requests run in the browser. The base profiles add about 29 kB gzipped. The street plan adds about 46 kB when the route is chosen or the walker approaches. Hommachi planting locations use another 5 kB near that street.

Eight building files total about 349 kB gzipped. The nearest 256 m cells load first, to 215 m in Balanced and 265 m in High. A 62 m margin prevents repeated disposal at a boundary. Each cell uses one mesh and the existing facade atlas. Leaving the district releases the meshes, street props, ground and rail batches. The small survey stays available for route planning. Inspect `document.body.dataset.kyotoExpansion` with `?audit=1` for residency, triangles and failures.

Planning a walk to Shichijō or Kyoto Station also fetches a 215 kB gzipped survey. The 32 central building sectors total about 999 kB gzipped. Only nearby sectors are requested, up to three downloads at once. Construction runs in distance order across frames. The river, bridge and station load in stages. Their local visitors appear within walking distance. The arcade, bus shelters, entrance and atrium supply roof outlines to the existing four rain masks. During travel, old cells remain available until arrival or cancellation. Returning to the shrine releases those resources.

The seven further districts have independent street surveys and share the same 256 m cell grid. Choosing a route can fetch more than one survey. Nearby architecture and foliage load in stages, with smaller detail batches around individual landmarks. A reduced roofline from 2,974 PLATEAU buildings fills the western view from the eastern hills without keeping the corresponding street meshes resident.

## Rebuild the data

The generated files are checked in. Rebuilding them requires the repository's npm dependencies, Python 3.9 or newer and curl. Run these commands from the repository root.

```sh
node scripts/kyoto-plateau.mjs
python3 -B scripts/kyoto_north.py
node scripts/kyoto-north-gardens.mjs
node scripts/kyoto-central.mjs
for district in west gojo higashiyama sanjo nijo okazaki gyoen
do
  node scripts/kyoto-central.mjs --"$district"
done
node scripts/bake-kyoto-overlook.mjs
```

The first command fetches ranges of the pinned PLATEAU ZIP and checks its directory. The second uses a dated Overpass query and the existing GSI source tiles. Run the planting generator after those imports. The central importer checks the Hommachi join against the completed north survey. Each district has its own tile list. Regenerate the distant rooflines after rebuilding all districts. The importers accept `--offline` once their inputs are cached under `.tmp`. Add `--check` to the central command to verify byte-for-byte agreement without writing files.

```sh
python3 -B scripts/kyoto_plateau_test.py
python3 -B scripts/kyoto_north_test.py
python3 -B scripts/kyoto_central_test.py
node --test scripts/kyoto-plateau.test.mjs scripts/kyoto-central.test.mjs
npm test
npm run build
```

For a further extension, review the source tile list, OSM query bounds and GSI coverage before extending the 256 m grid. Keep the original map origin and a common elevation row. Check adjoining streets against access tags, compare covered bridges and train lines, then test the actual walking domain through the seam in both quality modes. A graph edge alone cannot guarantee a clear passage.

The [building manifest](../fushimi_inari/geography/kyoto/source.json), [Tōfukuji street manifest](../fushimi_inari/geography/kyoto/north-source.json) and [central Kyoto manifest](../fushimi_inari/geography/kyoto/central/source.json) contain source URLs, transformations, licenses and fingerprints. See [NOTICE](../NOTICE) for attribution.
