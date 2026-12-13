# Azumamaro shrine and the southern service lane

The small shrine south of the Rōmon has its own approach, haiden and rear sanctuary. This work leaves the main Fushimi Inari worship buildings and their entrances in place. It uses the existing OpenStreetMap survey, Kyoto public data, a walking video and photographs. All finishes and models are drawn locally.

## The court at pedestrian height

- [Inishie Japan, 00:07 to 00:41](https://www.youtube.com/watch?v=VJ2TfAT-DM8&t=7s) shows the reception windows on the left, a long covered rack of ema and senbazuru on the right, and a stone case by the walk. At [00:33](https://www.youtube.com/watch?v=VJ2TfAT-DM8&t=33s) the camera turns towards the copper gable, pale steps, lattice, plum crest, sacred rope and offering box. These views set the proportions of 305214616 and 305214824. The rear roof over 952687113 uses the [photographed crossed finials](https://gosyuin-kyoto.com/azumamarojinja/). Interior sight lines, rear walls, roof rises, paper colours and the unlettered offerings are interpretations.
- [The two adjacent shrines](https://gosyuin-kyoto.com/azumamarojinja/) and [a second view of the pair](https://kyoto1966.blog.fc2.com/blog-entry-740.html) establish the lower transverse copper roof of 荷田社 on the left and the frontal gable and stone lamps of 春葉殿 on the right. The name order on OSM nodes 3494101769 and 3494101790 is reversed in this view. Their surveyed positions remain the two centres inside 305214840. The model follows the photographic order.
- The [Kyoto City heritage record](https://kyoto-irodoru.city.kyoto.lg.jp/fushimi/kadanoazumamaro-n.html) and [photograph of the posted plan](https://gosyuin-kyoto.com/azumamarojinja/) identify the gate, walls and study of the former Kada residence. The roofed gate already occupies the front of 305214597. Its wall now continues around the shoulder of the shrine courtyard, leaving the interior court open behind the gate. The [municipal stone record HU123](https://www2.city.kyoto.lg.jp/html/somu/rekishi/fm/ishibumi/html/hu123.html) supplies a height of 155 cm, width and depth of 25 cm and the inscription with 東満. The marker is anchored to node 10775168006. The separate tan notice on the wooden door remains unlettered.

The three rows of wooden donor plaques follow the earlier lane survey. The lettering in that view cannot be read at full scale. Five generic communal dedications from the initial torii passage stand in for individual names.

## The southern skyline

[Geospatial Information Authority of Japan aerial photography](https://maps.gsi.go.jp/#18/34.96667/135.77275/&base=seamlessphoto&ls=seamlessphoto&disp=1) provides roof directions, shadows and tree cover. The [GSI tile source](https://maps.gsi.go.jp/help/use.html) is seamlessphoto at zoom 18, centred near tile 229938/103864. Four new crowns use the existing Ochaya garden batch. Trunk placement is approximate and avoids the registered walls and lanes.

The rear houses use the existing OSM outlines and neutral timber, tile, shutters and plaster. Roof slopes, glazing, sills, porches and storey heights are estimates. The two roof sections over 795552672 reflect the seam between two overlapping survey records. The taller east wing and lower return of 305218187 use the aerial roof limits. Its 8.2 m measured height and 3.13 m LOD1 rise differ substantially, so the intermediate visible peak is an approximation.

The roofline across the parking area is checked against [Project PLATEAU Kyoto 2025 CityGML v5](https://www.geospatial.jp/ckan/dataset/plateau-26100-kyoto-shi-2025), meshes 52353651 and 52353661, Ministry of Land, Infrastructure, Transport and Tourism. The comparisons below use estimated polygon intersection over union. Heights are relative to local ground because the court is levelled in the viewer.

| OSM way | CityGML building ID prefix | Overlap | Measured height |
| --- | --- | --- | --- |
| 626313856 | 595230a | 0.86 | 7.9 m |
| 795552599 | 5097ad5 | 0.81 | 8.8 m |
| 795552100 | 08a6eb9 | 0.68 | 8.1 m |
| 795552602 | f2fadd5 | 0.93 | 10.5 m |
| 795552608 | a901859 | 0.55 | 4.7 m |
| 795552601 | 1f530e2 | 0.65 | 7.2 m |

The [local apartment exterior](https://lifullhomes-index.jp/buildings/b-32001434/) supports pale surfaces, deep eaves and balconies on the three-storey block. The listing uses 晴雲 where the map has 青雲. No property sign is assigned. The matches for 795552623, 795552605, 795552662 and 795552665 are particularly weak and their silhouettes are estimates only.

## Rear edge of the visitor parking area

The [walk around the parking area at 00:23–00:29](https://www.youtube.com/watch?v=SYxjY4eT7CY&t=23s) shows a long tiled gable, a pale upper wall, warmer plaster, an off-centre balcony, dark screening, trees and overhead utility lines. Together with GSI aerial photography these inform the varied profiles of 626313856, 795552100, 795552601, 795552624 and 795552625. The correspondence of individual finishes to parcels, pitches, openings, utility drops, shrub positions and night occupancy are estimates. The parking aisles retain the open ground where the older aerial still shows the former 参集殿 hall.

| OSM way | CityGML prefix | Approximate overlap | Height used |
| --- | --- | ---: | --- |
| 795552624 | 548173d | 0.57 | 7.6 m |
| 795552625 | dd1fc03 | 0.71 | 7.4 m |
| 795552619 | bca678c | 0.64 | 4.6 m |
| 795552102 | e196d05 | 0.82 | 3.5 m |
| 795552622 | bad2104 | 0.68 | 6.6 m |
| 795552103 | a7d6d17 | 0.49 | 6.2 m, approximate |
| 305215301 | No matching outline | — | 3.16 m, approximate |

The small pale rectangle on the aerial at 305215301 supplies the outline of a low, closed structure. Its sheet roof, louvres, shutter, downpipe and cabinet are inferred. The last two segments of retaining wall 1158581157 follow the registered corner behind it. A screen follows the southern recess of parking polygon 626313864. The heights, posts, timber and utility spans are estimates. Both street returns at 305215287 and 305215309 retain their existing public fronts. Their high windows and rear service fittings are inferred.

At the bend of service alley 305218202, four roof outlines overhang the 3 m strip in the map. The model interprets the surveyed polygons as roof limits, setting the closed ground-floor walls and their collision boxes back from the paved shoulders. No route, entry, parking stall or building use is inferred from an overhang. The tests in `pilgrim-parking-edge.test.mjs` check surveyed corners, roof peaks, support, fallback conditions, texture sharing, a geometry budget and both sides of four service routes.

Only the strips visible above adjacent buildings receive rear trim on 305215308, 305215298 and 305215320. Between the southern roofs, 795552676, 795552099 and 795552098 retain their background volumes. Two storeys agree with CityGML buildings 9287f7b, d036d5d and abfb5a7, with respective outline overlaps of 0.67, 0.81 and 0.87. The matches for 795552616 and 795552617 overlap less than a quarter of each lot, so these walls have blind service bands. All five use the existing mineral material.

## Geometry and access checks

Two previous owners keep their IDs. Eight additional footprints cover the gate, the side shrines, the rear sanctuary and adjacent buildings. Seven more are visible behind Temizuya, two close the far end of the service-lane view, and eight supply the returns visible between them. The latter groups share the existing merchant texture. Shrine finishes use one 512 × 512 sheet. The separate terrain finish preserves the walking mask. Only the tessellation changes in the last service-lane cells, with the same height sampler and DEM offsets.

The tests in `azumamaro-annexes.test.mjs` check the owners, fallback cases, material reuse, finite geometry, collision clearance and rendered roadbed. The comparison of the two original Azumamaro buildings, the Ochaya group and the additions counts 50,034 triangles before and 34,956 afterwards. This local comparison excludes the displaced generic shells, changes in terrain triangulation and the rest of the viewer.
