import bpy
import json
import sys

source_path, output_path = sys.argv[sys.argv.index('--') + 1:]
with open(source_path, encoding='utf8') as source_file:
    source = json.load(source_file)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
mesh = bpy.data.meshes.new('Editable Shinme source')
mesh.from_pydata(source['vertices'], [], source['faces'])
obj = bpy.data.objects.new('Shinme', mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active = obj
obj.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=.0001)
bpy.ops.object.mode_set(mode='OBJECT')
mesh.remesh_voxel_size = .024
bpy.ops.object.voxel_remesh()
smooth = obj.modifiers.new('Soften anatomical joins', 'SMOOTH')
smooth.factor = 1
smooth.iterations = 3
bpy.ops.object.modifier_apply(modifier=smooth.name)
triangulate = obj.modifiers.new('Triangulate', 'TRIANGULATE')
bpy.ops.object.modifier_apply(modifier=triangulate.name)
decimate = obj.modifiers.new('Static triangle budget', 'DECIMATE')
decimate.ratio = min(1, 2100 / len(obj.data.polygons))
bpy.ops.object.modifier_apply(modifier=decimate.name)
result = {
    'vertices': [[v.co.x, v.co.z, -v.co.y] for v in obj.data.vertices],
    'faces': [list(p.vertices) for p in obj.data.polygons],
}
with open(output_path, 'w', encoding='utf8') as output_file:
    json.dump(result, output_file, separators=(',', ':'))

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
