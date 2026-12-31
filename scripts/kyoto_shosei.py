"""Retain Ingetsu-chi's island rings and the tree and wall survey within Shōsei-en."""
import hashlib
import json

import kyoto_north as osm


CACHE = osm.CACHE.with_name('shosei-osm.json')
BBOX = '34.98965,135.76145,34.99272,135.76510'
QUERY = (f'[out:json][timeout:50][date:"{osm.AS_OF}"];\n(\n'
         f'  way({BBOX});\n  node[natural]({BBOX});\n'
         f'  relation[type=multipolygon]({BBOX});\n);\nout body;\n>;\nout skel qt;\n')
GARDEN, POND = 31840918, 14745343


def within(point, ring):
    x, z = point
    inside = False
    for (a, b), (u, v) in zip(ring, ring[1:]):
        if (b > z) != (v > z) and x < a + (u - a) * (z - b) / (v - b):
            inside = not inside
    return inside


def garden_survey(records):
    # A recursion may return a skeleton as well as the tagged object.
    features = {}
    for obj in records:
        key = (obj['type'], obj['id'])
        if key not in features or 'tags' in obj:
            features[key] = obj
    nodes, ways = {}, {}
    for (kind, key), item in sorted(features.items()):
        if kind == 'node':
            nodes[key] = [round(t, 3) for t in osm.xy(item['lat'], item['lon'])]
        if kind == 'way':
            ways[key] = [nodes[n] for n in item['nodes']]

    ring = ways[GARDEN]
    relation = features['relation', POND]
    borders = {'inner': [], 'outer': []}
    for member in relation['members']:
        shape = ways[member['ref']]
        if member['type'] != 'way' or len(shape) < 4 or shape[0] != shape[-1]:
            raise ValueError('Check the changed Ingetsu-chi shoreline before rebuilding')
        borders[member['role']].append(shape)
    if ring[0] != ring[-1] or len(borders['outer']) != 1 or len(borders['inner']) != 4:
        raise ValueError('Review the garden boundary or island count')
    pond = dict(outer=borders['outer'][0], inner=borders['inner'])

    items = []
    for key, points in ways.items():
        tags = features['way', key].get('tags', {})
        if not ('building' in tags or 'barrier' in tags or tags.get('natural') in ('wood', 'tree_row')):
            continue
        if not any(within(p, ring) or p in ring for p in points):
            continue
        keep = {k: tags[k] for k in ('name', 'natural', 'barrier', 'building') if k in tags}
        items.append(dict(id=f'way/{key}', tags=keep, points=points))
    trees = [dict(x=x, z=z) for key, (x, z) in nodes.items()
             if features['node', key].get('tags', {}).get('natural') == 'tree' and within((x, z), ring)]
    return dict(garden=ring, pond=pond, items=items, trees=trees)


def read(offline):
    data = osm.source(CACHE, offline, QUERY)
    records = sorted(data['elements'], key=lambda e: (e['type'], e['id']))
    encoded = json.dumps(records, sort_keys=True, separators=(',', ':')).encode()
    metadata = dict(query=QUERY, sortedOsmElements=hashlib.sha256(encoded).hexdigest(),
                    garden=f'way/{GARDEN}', pond=f'relation/{POND}')
    return garden_survey(records), metadata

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
