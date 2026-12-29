"""Export individually anchored buildings, preserving source dimensions and details."""
from pathlib import Path
import bpy
from mathutils import Matrix
from math import pi
root = Path(__file__).resolve().parents[1]
out = root / "integrated-world"
out.mkdir(exist_ok=True)
zones = {
    "romon": ("Z01_", "T00_", "T01_Retaining_", "Romon_Step_", "Romon_Stair_"),
    "gehaiden": ("Z02_",),
    "naihaiden": ("Z03_Naihaiden_", "Z03_StairLantern_", "Sanctuary_Step_", "Sanctuary_Stair_"),
    "honden": ("Z03_Honden_", "Z03_Tamagaki_"),
}
for name, prefixes in zones.items():
    bpy.ops.wm.open_mainfile(filepath=str(root / "fushimi_inari_master.blend"))
    for obj in list(bpy.data.objects):
        if obj.type != "MESH" or not obj.name.startswith(prefixes):
            bpy.data.objects.remove(obj, do_unlink=True)
    groups = {}
    for obj in list(bpy.data.objects):
        bpy.context.view_layer.objects.active = obj
        for modifier in list(obj.modifiers):
            bpy.ops.object.modifier_apply(modifier=modifier.name)
        mat = obj.data.materials[0].name if obj.data.materials else "Default"
        groups.setdefault(mat, []).append(obj)
    for mat, objects in groups.items():
        bpy.ops.object.select_all(action="DESELECT")
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        if len(objects)>1:
            bpy.ops.object.join()
        obj = bpy.context.object
        obj.name = mat
        obj.data.transform(Matrix.Rotation(pi/2,4,"Z") @ obj.matrix_world)
        obj.matrix_world = Matrix.Identity(4)
    bpy.ops.export_scene.gltf(filepath=str(out / f"{name}.glb"),export_format="GLB",export_apply=True)
    print("EXPORTED",name,len(groups))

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
