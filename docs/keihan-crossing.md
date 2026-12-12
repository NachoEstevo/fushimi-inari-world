# Keihan Fushimi-Inari · KH34

Walk west from the market entrance to the crossing on Inari-shinmichi, turn north at the post office and look up the ramp. The west entrance serves platform 1. The automatic arrival still uses platform 2 on the east side. Its exit gives the shorter route to the market and canal.

## Sources and interpretation

| Feature | Evidence | Interpretation in the scene |
| --- | --- | --- |
| Platforms and directions | [Keihan station diagram, 8 January 2026](https://www.keihan.co.jp/traffic/station/assets/pdf/info/station-151.pdf) | Separate south gates for Sanjo and Demachiyanagi on platform 1 and the Osaka direction on platform 2. Independent street ramps. The public walk up the west ramp ends at the ticket barriers. |
| Rail alignment and west entrance | [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [map around KH34](https://www.openstreetmap.org/#map=19/34.96820/135.76920) | Ways 30430501 and 335685468 supply the crossing nodes and curve. The station formation stays fixed. A short transition joins the existing train alignment to the surveyed street. Entry node 8818048774, footway 952687114 and building 626177632 locate the west porch. |
| Inari-shinmichi | [MLIT Kinki crossing inventory, January 2025](https://www.kkr.mlit.go.jp/road/fumikiri/karute6/927_kyoto_fushimiinari_6.pdf) | Two tracks, an 8 m crossing at 57°, 5 m of carriageway plus pedestrian strips of 1.5 and 2 m. The extra paving tapers to the existing street width beside the shops. The diagram does not fix the individual positions of equipment. |
| West wall and trackside equipment | [Station and crossing photographs](https://opentp2.blog.fc2.com/blog-entry-3152.html) and [walk from west to east at 00:14–00:56](https://www.youtube.com/watch?v=pzqrZKD0eR8&t=14s) | Folded panels, a wood soffit, vermilion columns, dark locker fronts, raised barriers and paired signal heads. The camera angle informs the proportions of the pillars and roof. |
| East entrance and ticketing | [Fushimi-Inari station photo guide](https://fushimiinari-guide.com/fushimiinari-station/) | Fox tiles, tactile paving, small steps beside the ramp, planters, a kiosk and ticket windows. The model fits these features around the existing accessible ramp. The booth layout, cabinet positions and the kiosk service side are inferred. |
| Rolling stock | [Keihan 13000 series](https://www.keihan.co.jp/traffic/railfan/vehicle/13000.html) and [paired trains at the crossing](https://opentp2.blog.fc2.com/blog-entry-3152.html) | Curved front mask, centre door, divided windscreen, two lamps, silver skirt, green upper panels and pale lower body. The seven-car formation and service display are illustrative. No specific run, fleet number or current timetable is implied. |

The station is a stylized reconstruction. References span multiple dates. Grades are fitted to the viewer's existing pavement and station datum. The separate southern crossing keeps the width of way 118026958. The track curve beyond it provides distant context. All signs and material patterns are drawn from code. External photographs and Street View pixels are excluded from the viewer.

## Runtime contract

- The same two running surfaces meet the original train at its local south end. The crossing deck follows both triangles of every street segment. Rail heads, joints and paint have small visual offsets. Only the additional shoulder and forecourt triangles contribute ground support.
- The slope inside the west porch has a dedicated height query. Its rails and closed gates block lateral movement. The entrance cannot be used to reach a live track. The original train door, platform, fare gates, animated arrival and return sequence keep their owners.
- Street construction uses a 1024 × 512 procedural sheet, a 256 × 128 mask for lit signage and fixtures, one opaque material and three indexed meshes before batching. Five canopy fixtures share the existing three-light pool with the street and mountain. There are no new per-frame callbacks, shadow lights or external asset requests. The train reuses the carriage sheet and existing material batches.
- The reference views are the west footway looking north, the crossing looking toward the train, the market facing the east porch, both ends of the platform ramp, and the south-facing view down the track curve. Inspect the roof outlines, paving seams and rail contact at eye height in both quality settings.

More parcel and market evidence is recorded in [the merchant study](keihan-merchants.md).
