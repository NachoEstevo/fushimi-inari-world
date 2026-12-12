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

## Geometry and access checks

Two previous owners keep their IDs. Eight additional footprints cover the gate, the side shrines, the rear sanctuary and adjacent buildings. Seven more are visible behind Temizuya, two close the far end of the service-lane view, and eight supply the returns visible between them. The latter groups share the existing merchant texture. Shrine finishes use one 512 × 512 sheet. The separate terrain finish preserves the walking mask. Only the tessellation changes in the last service-lane cells, with the same height sampler and DEM offsets.

The tests in `azumamaro-annexes.test.mjs` check the owners, fallback cases, material reuse, finite geometry, collision clearance and rendered roadbed. The comparison of the two original Azumamaro buildings, the Ochaya group and the additions counts 50,034 triangles before and 34,956 afterwards. This local comparison excludes the displaced generic shells, changes in terrain triangulation and the rest of the viewer.
