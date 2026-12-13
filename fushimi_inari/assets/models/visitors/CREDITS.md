# Visitor models

The base skeletons and Idle clips come from Quaternius, Ultimate Animated
Character Pack (November 2019).
License: CC0 1.0, as published by the author on OpenGameArt.

- Source and license: https://opengameart.org/content/animated-characters-pack
- Archive: https://opengameart.org/sites/default/files/ultimate_animated_character_pack_by_quaternius.zip
- Downloaded: 2026-10-20
- License text: https://creativecommons.org/publicdomain/zero/1.0/legalcode

Selected sources: Casual_Male.blend, Casual_Female.blend, Kimono_Female.blend.

The visible characters are original designs for this viewer. The visitor
exporter sculpts indexed meshes, colors and skin weights over the adapted CC0
armatures. It keeps the 69 original body animation channels, fits the legs and
adds facial controls, eyewear and travel accessories. At export time the
fringe is sampled over each face. Its soft shadow, the warm shading of hands
and the folds of the garments use the existing vertex colors. The runtime varies
wardrobe, stride, gaze, blink, expression and gestures per person. The reception
attendant uses the ivory and red robe with a two-bone reach for the commemorative
stamp. The characters and dress are interpretive. They do not depict actual
shrine staff or document a ritual.

## Rebuilding

From the repository root, run `node fushimi_inari/scripts/visitors/export.mjs`.
It reads the rig and Idle clip from each shipped file and replaces its rendered
geometry. Optional arguments are the input and output directories, in that
order. Both directories must already exist. No Blender installation is needed
to rebuild the meshes from the shipped rigs.

To start from the selected source files, use Blender 5.2 with
`--disable-autoexec` and `fushimi_inari/scripts/export_visitors.py`. Pass
the directory of extracted .blend files and an intermediate output directory
after `--`. This first stage limits weights to four influences per vertex and
omits finger tracks without corresponding bones. Then run the Node exporter
using the intermediate directory as input and this directory as output. Only
the three resulting GLBs are shipped with the viewer.
