# Kyoto north of Fushimi

The first extension covers 0.524 km² around Tōfukuji Station. The route starts on the Keihan Fushimi-Inari platform and follows the existing approach until the bank on Hommachi. From there the mapped street runs 1,840 m to the end of the itinerary. The station entrance is a short detour west at the marked crossing. The tracks, platforms and ticket hall are scenery.

## What comes from the surveys

- [Kyoto City, Project PLATEAU FY2025](https://www.geospatial.jp/ckan/dataset/plateau-26100-kyoto-shi-2025) provides building geometry. The importer converts EPSG:6697 coordinates into the viewer's local metre grid. It uses height above the model's ground surface where possible, otherwise the vertical extent of the LOD1 solid.
- In the original district the loader keeps OSM outlines and explicit heights. It pairs a footprint with a single PLATEAU candidate at an intersection-over-union of at least 0.52. If two footprints claim one model, the better match wins. The normal scene applies 4,997 modeled heights after excluding hand-built and protected sites. Some rectangular buildings also get a pitched roof from the model.
- Across the northern boundary the importer keeps 1,983 building candidates. The renderer leaves street centerlines and five platform canopies clear. That gives 1,839 buildings, including 1,837 with LOD2 roof data. Doors, shops, materials, street furniture, greenery and station details are procedural interpretations.
- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supply street access, rail alignments, water and station polygons. The walk connects four OSM ways. Only the checked Hommachi bridge gains pedestrian support across the previous gap. Tunnels, other bridges and private paths do not extend the walk.
- [GSI Japan](https://maps.gsi.go.jp/development/demtile.html) supplies the 10 m terrain grid. The last row matches the original survey. Street triangles split along the grid and its diagonals so the rendered surface follows the walking height.

## Loading and memory

The normal build ships the processed [data](../fushimi_inari/geography/kyoto/) locally. No CityGML, Overpass or tile requests run in the browser. The base profiles add about 29 kB gzipped. The street plan adds about 46 kB when the route is chosen or the walker approaches. Hommachi planting locations use another 5 kB near that street.

Eight building files total about 349 kB gzipped. The nearest 256 m cells load first, to 215 m in Balanced and 265 m in High. A 62 m margin prevents repeated disposal at a boundary. Each cell uses one mesh and the existing facade atlas. Leaving the district releases the meshes, street props, ground and rail batches. The small survey stays available for route planning. Inspect `document.body.dataset.kyotoExpansion` with `?audit=1` for residency, triangles and failures.

## Rebuild the data

The generated files are checked in. Rebuilding them requires the repository's npm dependencies, Python 3.9 or newer and curl. Run these commands from the repository root.

```sh
node scripts/kyoto-plateau.mjs
python3 -B scripts/kyoto_north.py
node scripts/kyoto-north-gardens.mjs
```

The first command fetches ranges of the pinned PLATEAU ZIP and checks its directory. The second uses a dated Overpass query and the existing GSI source tiles. Both importers support `--offline` once their inputs are cached under `.tmp`. The last command must follow both imports so its clearance checks include buildings and streets.

```sh
python3 -B scripts/kyoto_plateau_test.py
python3 -B scripts/kyoto_north_test.py
node --test scripts/kyoto-plateau.test.mjs
npm test
npm run build
```

For a further extension, review the source tile list, OSM query bounds and GSI coverage before extending the 256 m grid. Keep the original map origin and a common elevation row. Check adjoining streets against access tags, compare covered bridges and train lines, then test the actual walking domain through the seam in both quality modes. A graph edge alone cannot guarantee a clear passage.

The [building manifest](../fushimi_inari/geography/kyoto/source.json) and [street manifest](../fushimi_inari/geography/kyoto/north-source.json) contain source URLs, transformations, licenses and fingerprints. See [NOTICE](../NOTICE) for attribution.
