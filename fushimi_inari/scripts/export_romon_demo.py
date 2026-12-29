"""Derive a small integration asset; never save or alter the source blend."""
from pathlib import Path
import bpy
from mathutils import Matrix

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.open_mainfile(filepath=str(root / "fushimi_inari_master.blend"))
prefixes = ("Z01_", "T00_", "T01_Retaining_", "Romon_Step_", "Romon_Stair_")
for obj in list(bpy.data.objects):
    if obj.type != "MESH" or not obj.name.startswith(prefixes):
        bpy.data.objects.remove(obj, do_unlink=True)
# Keep original geometry, UVs, materials and meters. Batch only for rendering.
groups = {}
for obj in list(bpy.data.objects):
    bpy.context.view_layer.objects.active = obj
    for modifier in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    name = obj.data.materials[0].name if obj.data.materials else "Default"
    groups.setdefault(name, []).append(obj)
for name, objects in groups.items():
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    if len(objects) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    obj.data.transform(obj.matrix_world)
    obj.matrix_world = Matrix.Identity(4)
out = root / "integration-demo"
out.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out / "romon-original.glb"),
                          export_format="GLB", export_apply=True)
print("ROMON_DEMO_EXPORTED", len(groups), "material batches")

# SPDX-License-Identifier: CPAL-1.0
# The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
# "License"); you may not use this file except in compliance with the License. You may obtain a copy
# of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
# is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
# use of software over a computer network and provide for limited attribution for the Original
# Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
# Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
# KIND, either express or implied. See the License for the specific language governing rights and
# limitations under the License.
# The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
# Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
# Estevo. All Rights Reserved.
