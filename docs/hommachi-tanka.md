# Tanka on Hommachi-dōri

Follow the west side of [Hommachi-dōri](https://www.openstreetmap.org/way/57832384) north from the market. The red three-part noren marked 丹嘉 hangs between two glazed cases. A narrow cedar sign reads 伏見人形. The viewer stops at the shopfront.

## Evidence and interpretation

[Kyoto City's record 1–043](https://kyoto-irodoru.city.kyoto.lg.jp/higashiyama/tanka.html) identifies the low timber loft, gable roof with pan tiles, smoke hood, plaster lattice and figures on the lower eaves. The [oblique view](https://kyoto-irodoru.city.kyoto.lg.jp/higashiyama/images/tanka-a-5-2.JPG) also shows the smooth south wall, concrete base, downpipe and convex street mirror. The [frontal view](https://kyoto-irodoru.city.kyoto.lg.jp/higashiyama/images/tanka-a-5-1.JPG) and [July 2013 walk](https://kyoto1966.blog.fc2.com/blog-entry-146.html) informed the split between the two display cases, the deep doorway, the fabric folds, the timber tablet and the three recessed lower panels.

The three unpainted figures represent Ebisu, Fukurokuju and Kintarō, as identified by the city. Their poses and details are interpretations. [The kiln's account of Fushimi dolls](https://www.tanka.co.jp/about.html) illustrates beckoning cats, foxes and standing dolls. The viewer uses original models, facial features, garment patterns and hand-painted colours. The arrangement, number of pieces and evening illumination are illustrative. The scene makes no claim about current inventory or opening hours. All lettering and surface patterns are drawn locally.

[OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supplied the six-sided [parcel](https://www.openstreetmap.org/way/626177626). Its 8.13 m eastern edge fixes the display line and the rotation of the house. [Project PLATEAU, Kyoto City 2025](https://www.geospatial.jp/ckan/dataset/plateau-26100-kyoto-shi-2025), mesh `52353661`, building `bldg_4676fcc4-1208-402c-b43e-54aab7f27c71`, combines the main house and its lower neighbour into a single two-storey volume. Its 4.17 m vertical extent guides the upper eaves. The ridge height, the depth of the main roof and the shape of the smoke hood come from proportions in the photographs. The adjoining lower roof has a separate owner. The rear of this parcel follows the mapped outline with a simplified roof.

## Walking and rendering

The pavement starts 3.02 m west of the surveyed street axis, 43 mm above it. Four short panels follow the road grade and descend slightly towards the shop. Only the apron registers as a walkable mesh. Six boxes close the building perimeter, with the eastern box reaching the projecting board. The building owner registers the OSM identifier once, so the district can omit the former generic facade.

At assembly the house, apron, painted pieces and glass occupy four meshes. Once the walking surfaces are indexed, the apron joins the house in the shared street material. Together the shop parts account for 5,293 triangles. Of these, 4,569 use the shared material, 640 use a locally generated 512 × 256 sheet and 84 use a single transparent glass pass. Two entries use the street's existing pool of ground illumination. The mirror has a static painted reflection. The street model uses no new point lights, render targets, animation callbacks or remote images.

Run `node --test fushimi_inari/integrated-world/hommachi-tanka.test.mjs` at the repository root. Repeat with `node --no-warnings --loader ./scripts/webgpu-test-loader.mjs --test fushimi_inari/integrated-world/hommachi-tanka.test.mjs` for the WebGPU Three.js version. The checks cover footprint changes, duplicate owners, lettering, glazed display depth, print margins, walking support, collision clearance, mesh integrity and triangle limits.
