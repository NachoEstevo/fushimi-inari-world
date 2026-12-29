"""Convert selected CC0 Quaternius source characters to compact web GLBs.
Run Blender with --disable-autoexec and pass source/output directories after --.
"""
import bpy
import sys
from pathlib import Path
from mathutils import Vector

source, output = map(Path, sys.argv[sys.argv.index('--') + 1:])
output.mkdir(parents=True, exist_ok=True)
for name in ('Casual_Male', 'Casual_Female', 'Kimono_Female'):
    bpy.ops.wm.open_mainfile(filepath=str(source / (name + '.blend')))
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    arm.animation_data_clear()
    for action in list(bpy.data.actions):
        if action.name not in ('Idle', 'Walk', 'PickUp'):
            bpy.data.actions.remove(action)
    for mesh in (o for o in bpy.data.objects if o.type == 'MESH'):
        group = mesh.vertex_groups.get('Head')
        if group:
            pivot = arm.data.bones['Head'].head_local
            for vertex in mesh.data.vertices:
                weight = next((g.weight for g in vertex.groups if g.group == group.index), 0)
                vertex.co = pivot + (vertex.co - pivot) * (1 - .24 * weight)
    for mat in bpy.data.materials:
        color = tuple(mat.diffuse_color)
        if mat.name == 'Skin': color = (.58, .36, .22, 1)
        if mat.name == 'Face': color = (.025, .018, .013, 1)
        if mat.name == 'Hair': color = (.035, .023, .018, 1)
        if name == 'Kimono_Female' and mat.name == 'Clothes': color = (.34, .17, .22, 1)
        mat.use_nodes = True
        mat.node_tree.nodes.clear()
        bsdf = mat.node_tree.nodes.new('ShaderNodeBsdfPrincipled')
        bsdf.inputs['Base Color'].default_value = color
        bsdf.inputs['Roughness'].default_value = .85
        out = mat.node_tree.nodes.new('ShaderNodeOutputMaterial')
        mat.node_tree.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    bpy.context.scene.frame_set(0)
    arm.animation_data_create()
    arm.animation_data.action = bpy.data.actions.get('Idle')
    arm.animation_data.action_slot = arm.animation_data.action.slots[0]
    bpy.ops.export_scene.gltf(filepath=str(output / (name + '.glb')), export_format='GLB',
        export_animations=True, export_animation_mode='ACTIVE_ACTIONS', export_force_sampling=True,
        export_extras=False, export_cameras=False, export_lights=False)
    print('EXPORTED', name)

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
