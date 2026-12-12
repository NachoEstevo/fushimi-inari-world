Temizuya close-up details
========================

`refineTemizuyaDetails(group)` from `temizuya-details.mjs` runs **after**
`refineEntranceObjects(group, materials)` and before `installPrecinctLife`.
The adapter returns its detail group, returns the existing group on repeated calls, and
returns null for other zones or a basin that has not received the hollow-basin
refinement. It preserves interaction roots, lighting, colliders, placement and ladles.

The reference `photo_7_2026-10-20_17-41-36.jpg` shows a rough rectangular
stone rim, irregular moss, dark wet runoff channel, metal ladle rims and handle
ferrules. The details inherit the mapped translation and yaw through the existing
pavilion coordinate frame.
The 2.2 x 1.25 m basin is retained. Detail dimensions are inferred
from the photograph. The runoff channel occupies z=.70–.957 on the existing
3.8 m deep plinth. No additional basin or central fountain is created.

Two existing ladles remain children of the pavilion and keep userData.ladle.
Their attached cup rims and ferrules follow the current lift/pour animation.
The spout, curved stream and animated water use one basin coordinate frame.
Replacement moss comprises 58 small flattened patches at the lower wet seam
and drain; instance colours are not multiplied by a dark base material.

Water, timber and verification
------------------------------

The [front view of the canopy](https://fushimiinari-guide.com/wp-content/uploads/DSC_0677-2_20190331.jpg)
and [oblique view](https://ameblo.jp/kenkyaku34/entry-12834315111.html)
inform the horizontal copper laps, gold rafter ends, bearing blocks, floral
panel, post feet and suspended straw line. The floral relief is an interpretation.
The [Okusha washing place](https://cdn.japan-travel-note.com/images/00126/39.jpg)
has its own mapped four-post structure. Its timber, paired folded paper, rough
stone bowl, spout and crosspieces follow this photograph and the R102 record.

Each jet is joined to its receiving surface before spatial batching. Both use
local XY with Z up. The final ring extends 3 mm below the pool and its centre
defines the impact in both shaders. The lightweight reflected ceiling is painted
from the timber layout. It reuses the water controller's light mode and clock.
No scene capture or transmission pass is required.

`temizuya-basin.test.mjs` checks the open trough, ladle controls, support level,
jet alignment, static batching and material identity. The canopy, wet-stone,
mapped shelter and spatial-batch tests cover profiles, spacing and walkability.
