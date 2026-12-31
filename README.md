<h1 align="center">Fushimi Inari</h1>

<p align="center">
  A walk through Kyoto, from the train platform to the summit of Inariyama.<br>
  Built in Three.js by <a href="https://nachoestevo.com">Ignacio Estevo</a>.
</p>

<p align="center"><strong><a href="https://kyoto.nachoestevo.com/">Explore in your browser →</a></strong></p>

[![Sunlight falls between the inscribed vermilion gates of Senbon Torii](docs/images/senbon-torii.webp)](https://kyoto.nachoestevo.com/)

## From the train to the mountain

The doors open at **Keihan Fushimi-Inari**. Tap through the fare gates, cross the canal and wait for the JR train to pass. At Hommachi, turn toward the first great torii or take the shop-lined lane through Urasandō.

<p align="center">
  <img src="docs/images/keihan.webp" width="49%" alt="Green and white Keihan train beside the platform at Fushimi-Inari">
  <img src="docs/images/urasando.webp" width="49%" alt="The first red torii between the shops on Urasandō">
</p>

Order a matcha soft serve, browse the fox masks or stop to talk. **Japanese voices and English subtitles** carry the conversations. Aki, the traveler with a camera, wants to send a postcard to her sister. Meet her again at the lookout and help her pick the photograph.

<p align="center">
  <img src="docs/images/matcha.webp" width="49%" alt="A vendor behind the soft-serve counter with matcha cones on display">
  <img src="docs/images/masks.webp" width="49%" alt="Six painted fox masks above a shelf of souvenirs">
</p>

Beyond **Rōmon**, the path splits into two tunnels of gates at Senbon Torii. Follow either side to Okusha, then climb past Shin-ike pond. The **Keihan → Summit loop** covers **4.38 km** in the model, including the descent back to Rōmon.

<p align="center">
  <img src="docs/images/stone-foxes.webp" width="49%" alt="A pair of stone foxes guarding the forest entrance to Senbon Torii">
  <img src="docs/images/senbon-fork.webp" width="49%" alt="Two tunnels of gates framed by inscribed granite pillars at Senbon Torii">
</p>

At **Shin-ike**, take the short stone path to the water and choose **Clap across the pond**. Listen for the echo and look down for the carp. On a clear spring night, watch for fireflies along the reeds.

<p align="center">
  <img src="docs/images/shin-ike.webp" width="49%" alt="Stepping stones leading to the edge of Shin-ike pond">
  <img src="docs/images/shin-ike-carp.webp" width="49%" alt="Three carp diving beneath ripples on the surface of Shin-ike">
</p>

Face west at **Yotsutsuji** to see the sun drop behind Kyoto. Press **T** to stay for nightfall, then follow the lanterns back down.

<p align="center">
  <img src="docs/images/yotsutsuji.webp" width="49%" alt="Kyoto and the distant hills in the orange light of sunset from Yotsutsuji">
  <img src="docs/images/romon-night.webp" width="49%" alt="The illuminated Rōmon gate at the foot of the mountain after dark">
</p>

*Captured in the viewer in December 2026. To get this look, open **Menu → Scene**, set **Visual style** to **Anime** and choose **High quality**.*

## How to explore

Select **Enter** to start the arrival with sound. Open **Routes** to choose a walk or plan your own. **Normal** is the default graphics setting. You can switch quality, visual style, season, weather and time of day mid-walk from **Menu → Scene**.

| Control | Action |
| --- | --- |
| **W A S D** · mouse · **Shift** | Walk, look around and run |
| **E** · **↑ ↓** · **1–9** | Interact, browse choices and pick a reply or item |
| **J** | Open your travel journal |
| **G** | Open fast travel |
| **T** | Cycle through day, sunset and night |
| **M** · **L** | Mute sound or switch the flashlight on and off |
| **Esc** | Release the mouse or open the menu |
| **Camera icon** | Frame a photo, adjust exposure and save a PNG up to 3840 pixels wide |

On a touch screen, drag the left circle to walk and swipe the view to look around.

### Walk north to Kyoto Station

Open **Menu → Routes** and choose **Keihan → Tōfukuji · North Kyoto**. Turn left at the bank on Hommachi, pass the shops and cross the third bridge. At the pedestrian crossing, turn left to see the station entrance or keep going to Hommachi North. The full route from the platform is about 2.06 km.

Choose **Keihan → Kyoto Station** for the full **3.87 km** walk. Follow the south sidewalk of Shichijō Bridge across the Kamo. Look for the Sujin festival float on the way to Kyoto Tower. From the plaza, follow the yellow paving into the station and turn west to climb the Grand Staircase. Press **T** to see the steps light up at night.

<p align="center">
  <img src="docs/images/shichijo.webp" width="49%" alt="Shichijō Bridge and the evening sky reflected in the Kamo">
  <img src="docs/images/kyoto-station.webp" width="49%" alt="The tower reflected in the glass over Kyoto Station's main entrance">
</p>

### Cross the station and explore Kyoto

Choose **Kyoto Station → Hachijō Exit** in **Routes**. Go up to 2F on the west side of the hall. Turn left under the Grand Staircase, follow the yellow signs through the North–South Passage and take the east stairs down to Hachijō Street. The ekiben counter on 2F serves three boxed lunches.

From the south side, head west to Tō-ji and the railway museum in Umekōji. Other walks lead through Gion, up to Kiyomizu-dera, across the stepping stones of the Kamo or through the gates of Nijō Castle. The [district guide](docs/kyoto-expansion.md) lists the coverage and its limits.

### Jump to a stop

Press **G**, select **Travel** on the map or open **Menu → Travel**. Pick an area and choose one of **87 stops**. For a local walk, choose **Travel to the start** in **Routes**. The distances here are straight lines. **Routes** measures the walk along the streets. You can cancel while the destination loads and stay where you were.

Already planning a walk? Open **Preview route on map**, select a stop and press **Travel to** when available. Moving the map pin alone leaves you in place.

## Run locally

Use Node.js, npm, Python 3 and a browser with WebGPU or WebGL 2. From the repository root, run

```sh
npm ci
npm run build
python3 -m http.server 8420 --bind 127.0.0.1 --directory dist
```

Open [the local viewer](http://127.0.0.1:8420/integrated-world/index.html). The static build bundles Three.js and the runtime assets. Stop the server with **Ctrl+C**.

Run `npm test` for the viewer and packaging tests. Check visual changes in a browser with both quality settings. The active viewer lives in [integrated-world](fushimi_inari/integrated-world/). See [architecture](docs/architecture.md), [build and hosting](docs/run-and-host.md) and [reconstruction notes](docs/sector-review.md).

## Map and credits

The [geographic study area](fushimi_inari/geography/manifest.json) spans about **2.55 × 2.45 km** around the shrine. The [Kyoto survey](docs/kyoto-expansion.md) covers **24.71 km²** in 377 streamed cells from Tōfukuji to the Kamo Delta. Public walks follow selected streets and paths within those cells. Mapped trails and elevation data anchor the walk. Building details, shop displays, inscriptions, lighting and the distant skyline include artistic estimates.

- **Map** · © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL), [GSI elevation tiles](https://maps.gsi.go.jp/development/demtile.html) and the [official shrine map](https://inari.jp/trip/map01/).
- **3D buildings** · © Kyoto City, [MLIT Project PLATEAU FY2025](https://www.geospatial.jp/ckan/dataset/plateau-26100-kyoto-shi-2025), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We reprojected and simplified the CityGML geometry, matched buildings to OpenStreetMap and generated street-facing details. See the [data sources and modifications](fushimi_inari/geography/kyoto/source.json).
- **Voices and sound** · [Conversations and effects](fushimi_inari/assets/audio/encounters/CREDITS.md), [station](fushimi_inari/assets/audio/recorded-station/CREDITS.md), [rail](fushimi_inari/assets/audio/recorded-rail/manifest.json), [footsteps](fushimi_inari/assets/audio/footsteps/CREDITS.md), [birds](fushimi_inari/assets/audio/CREDITS.md), [music and pond recordings](fushimi_inari/assets/audio/walking-score/CREDITS.md).
- **Models and materials** · [Visitors](fushimi_inari/assets/models/visitors/CREDITS.md), [station cat](fushimi_inari/assets/models/cat/CREDITS.md) and [street textures](fushimi_inari/assets/textures/streets/CREDITS.md).

## License

The original Fushimi Inari software is © 2026 Ignacio Estevo and is available under the [Common Public Attribution License 1.0](LICENSE) (CPAL-1.0). [Browse the source and build scripts](https://github.com/NachoEstevo/fushimi-inari-world) or read the [scope and notices](NOTICE).

When a graphical session starts, prominently display the credit and link specified in Exhibit B, including in larger works.

> Based on Fushimi Inari by [Ignacio Estevo](https://nachoestevo.com)

If you share a modified version or host it for others, make the covered source available under CPAL and document your changes. See sections 3, 14 and 15 of the [license](LICENSE).

Third-party software, geographic data, models, textures, illustrations, screenshots and audio retain their separate terms. The code license grants no additional rights to those materials.
