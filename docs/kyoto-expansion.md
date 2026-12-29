# Kyoto north of Fushimi

The first extension covers 0.524 km² around Tōfukuji Station. The route starts on the Keihan Fushimi-Inari platform and follows the existing approach until the bank on Hommachi. From there the mapped street runs 1,840 m to the end of the itinerary. The station entrance is a short detour west at the marked crossing. The tracks, platforms and ticket hall are scenery.

The next 1,810 m connect Hommachi North to the Karasuma side of Kyoto Station. The itinerary follows 48 OpenStreetMap ways, including the south sidewalk across the Kamo. The two districts occupy 40 cells of 256 × 256 m. The new L-shaped area adds 2.097 km² around the original eight cells. The survey covers streets beyond the itinerary. Only some buildings have accessible interiors.

## Walk or travel

In **Menu → Routes**, select **Keihan → Shichijō Station** to end on the east bank or **Keihan → Kyoto Station** to continue across the bridge. The second walk measures about 3.87 km. At the station, follow the yellow paving to Central Gate and walk west to the stairs. You can walk through the public hall and up to the upper terrace. The ticket gates, trains, underground shopping areas and the tower observatory are scenery.

**G**, the map's **Travel** button and **Menu → Travel** open the same 20 destinations. The distances use the horizontal distance to the arrival point. The walking planner measures the street route. The traveler stays at the original location until the destination is ready. Cancel with the button or **Esc**. On a network failure, open Travel again to retry. Public travel leaves the diagnostic camera list and automatic route controls disabled.

The travel screen shows which part of the destination is loading. When visiting the shrine, the browser starts fetching nearby textures while it assembles the buildings. A paused trip can fetch up to four textures at once. Walking keeps the usual limit of two, and texture uploads remain at least 50 ms apart. Cancelling releases the traveler at the next safe point between batches. Shared downloads can finish and serve a later visit.

## What comes from the surveys

- [Kyoto City, Project PLATEAU FY2025](https://www.geospatial.jp/ckan/dataset/plateau-26100-kyoto-shi-2025) provides building geometry. The importer converts EPSG:6697 coordinates into the viewer's local metre grid. It uses height above the model's ground surface where possible, otherwise the vertical extent of the LOD1 solid.
- In the original district the loader keeps OSM outlines and explicit heights. It pairs a footprint with a single PLATEAU candidate at an intersection-over-union of at least 0.52. If two footprints claim one model, the better match wins. The normal scene applies 4,997 modeled heights after excluding hand-built and protected sites. Some rectangular buildings also get a pitched roof from the model.
- Around Tōfukuji the importer keeps 1,983 building candidates. The renderer leaves street centerlines and five platform canopies clear. That gives 1,839 buildings, including 1,837 with LOD2 roof data.
- The Shichijō and Kyoto Station cells contain 5,562 candidates, including 5,341 with roof triangles. After access checks and replacement of selected buildings by hand-built landmarks, 5,060 building shells remain. The offline generator places storefronts, lamps, trees and planters against the same streets and footprints. Shops, colors, station details, pedestrian activity and traffic are artistic interpretations.
- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supply street access, rail alignments, water and station polygons. The route along Hommachi connects four OSM ways. The next section follows [pinned junctions](../scripts/kyoto_central_walk.py) in either direction. The importer checks pedestrian access and flags changes to the bridge, indoor sections and direction restrictions. The Hommachi and Shichijō decks have explicit walking surfaces.
- [GSI Japan](https://maps.gsi.go.jp/development/demtile.html) supplies the 10 m terrain grid. The last row matches the original survey. Street triangles split along the grid and its diagonals so the rendered surface follows the walking height.

## Landmarks and materials

The five arches and parapets follow [Kyoto's bridge guide](https://www.city.kyoto.lg.jp/kensetu/cmsfiles/contents/0000149/149842/hashishirube07.pdf). The street entrances use the [Keihan station plan](https://www.keihan.co.jp/traffic/station/assets/pdf/info/station-160.pdf). The ship-shaped float is an interpretation of the [Sujin community's festival display](https://sujin.jp/news/column/%E5%B4%87%E4%BB%81%E3%81%AE%E7%A5%AD%E5%9B%83%E5%AD%90-%E3%81%AA%E3%82%93%E3%81%A7%E3%82%82-q%EF%BC%86a/).

The [station's public spaces](https://www.kyoto-station-building.co.jp/service/square/), [venue manual](https://www.kyoto-station-building.co.jp/app/themes/kyoto-station-building/service/eventspace/pdf/manual.pdf) and [structural drawings](https://www.kanebako-se.co.jp/works/view/240) informed the glass grid, roof and stair geometry. The 171 steps rise 35 m from the fourth-floor square. An original illustration spans 125 illuminated risers. The [tower](https://www.kyoto-tower.jp/about/) and hotel share a profile with the reflection in the station windows. The glass and river sample projected silhouettes with view-dependent offsets. These approximations avoid extra scene renders and omit moving reflections.

## Loading and memory

The normal build ships the processed [data](../fushimi_inari/geography/kyoto/) locally. No CityGML, Overpass or tile requests run in the browser. The base profiles add about 29 kB gzipped. The street plan adds about 46 kB when the route is chosen or the walker approaches. Hommachi planting locations use another 5 kB near that street.

Eight building files total about 349 kB gzipped. The nearest 256 m cells load first, to 215 m in Balanced and 265 m in High. A 62 m margin prevents repeated disposal at a boundary. Each cell uses one mesh and the existing facade atlas. Leaving the district releases the meshes, street props, ground and rail batches. The small survey stays available for route planning. Inspect `document.body.dataset.kyotoExpansion` with `?audit=1` for residency, triangles and failures.

Planning a walk to Shichijō or Kyoto Station also fetches a 215 kB gzipped survey. The 32 central building sectors total about 999 kB gzipped. Only nearby sectors are requested, up to three downloads at once. Construction runs in distance order across frames. The river, bridge and station load in stages. Their local visitors appear within walking distance. The arcade, bus shelters, entrance and atrium supply roof outlines to the existing four rain masks. During travel, old cells remain available until arrival or cancellation. Returning to the shrine releases those resources.

## Rebuild the data

The generated files are checked in. Rebuilding them requires the repository's npm dependencies, Python 3.9 or newer and curl. Run these commands from the repository root.

```sh
node scripts/kyoto-plateau.mjs
python3 -B scripts/kyoto_north.py
node scripts/kyoto-north-gardens.mjs
node scripts/kyoto-central.mjs
```

The first command fetches ranges of the pinned PLATEAU ZIP and checks its directory. The second uses a dated Overpass query and the existing GSI source tiles. Run the planting generator after those imports. The last command checks the Hommachi join against the completed north survey and reads nine CityGML tiles. The importers accept `--offline` once their inputs are cached under `.tmp`. Add `--check` to the central command to verify byte-for-byte agreement without writing files.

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
