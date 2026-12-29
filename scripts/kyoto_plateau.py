"""Extract compact metric records for scripts/kyoto-plateau.mjs using Python 3.9+."""
from hashlib import sha256
from io import BytesIO
import argparse
import json
import math
from statistics import median
import xml.etree.ElementTree as ET

from kyoto_plateau_archive import ARCHIVE, PROJECT, ROOT, tiles

GEO = ROOT / 'fushimi_inari' / 'geography'
ORIGIN = json.loads((GEO / 'manifest.json').read_text())['origin']
DY = math.pi / 180 * 6378137
DX = DY * math.cos(math.radians(ORIGIN['lat']))
NORTH = (-700, -2062, 324, -1550)


def positions(pos_list):
    """EPSG:6697 latitude, longitude, orthometric height to the viewer's X,Y,Z."""
    values = list(map(float, pos_list.text.split()))
    if len(values) % 3 or not all(map(math.isfinite, values)):
        raise ValueError('Invalid CityGML coordinate')
    points = []
    for lat, lon, elevation in zip(values[::3], values[1::3], values[2::3]):
        point = [round((lon - ORIGIN['lon']) * DX, 3), round(elevation, 3),
                 round((ORIGIN['lat'] - lat) * DY, 3)]
        if not points or points[-1] != point:
            points.append(point)
    if points and points[-1] == points[0]:
        points.pop()
    return points


def polygons(node, key):
    result = []
    for face in node.findall(f'.//{{*}}{key}//{{*}}Polygon'):
        rings = [positions(p) for p in face.findall('.//{*}posList')]
        if rings and len(rings[0]) >= 3:
            result.append(rings)
    return result


def convert(node, bounds=None):
    edges = polygons(node, 'lod0RoofEdge')
    # An ambiguous outline or courtyard must not turn into a filled building.
    if len(edges) != 1 or len(edges[0]) != 1:
        return None
    outline = [[x, z] for x, _, z in edges[0][0]]
    xs, zs = zip(*outline)
    x, z = (min(xs)+max(xs))/2, (min(zs)+max(zs))/2
    left, top, right, bottom = bounds or (NORTH[0], NORTH[1], 1860, 910)
    if not (left <= x < right and top <= z < bottom):
        return None

    # CityGML measuredHeight may be rounded, missing or code-derived. The
    # vertical span of an actual LOD1 body is independent of the terrain datum.
    elevations = [float(y) for p in node.findall('./{*}lod1Solid//{*}posList')
                  for y in p.text.split()[2::3]]
    if not elevations:
        return None
    height = max(elevations) - min(elevations)
    if not 1.5 <= height <= 150:
        return None
    floors = int(node.findtext('{*}storeysAboveGround') or 0)
    levels = floors if floors > 0 and 1.8 <= height / floors <= 9 else 0
    data = dict(p=outline, h=round(height, 2), n=levels)
    usage = node.findtext('{*}usage')
    if usage:
        data['u'] = usage
    if node.find('{*}lod2Solid') is None:
        return data

    ground = polygons(node, 'GroundSurface')
    roof = polygons(node, 'RoofSurface')
    if not ground or not roof:
        return data
    base = median(y for face in ground for x, y, z in face[0])
    for face in roof:
        for ring in face:
            for point in ring:
                point[1] = round(point[1]-base, 2)
    data['roof'] = roof
    return data


def records(xml, bounds=None):
    checked = False
    for _, node in ET.iterparse(BytesIO(xml), events=('end',)):
        if not checked and node.tag.endswith('}Envelope'):
            if not node.get('srsName', '').endswith('/6697') or node.get('srsDimension') != '3':
                raise ValueError('Expected 3D EPSG:6697')
            checked = True
        if node.tag.endswith('}Building'):
            if not checked:
                raise ValueError('CityGML missing coordinate reference system')
            value = convert(node, bounds)
            if value:
                yield value
            node.clear()
        elif node.tag.endswith('}cityObjectMember') or node.tag.endswith('}appearanceMember'):
            node.clear()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true', help='only read cached ZIP ranges')
    args = parser.parse_args()
    sources = {}
    print(json.dumps(dict(archive=ARCHIVE, dataset=PROJECT, north=NORTH)))
    for tile, xml in tiles(offline=args.offline):
        sources[tile] = sha256(xml).hexdigest()
        for record in records(xml):
            print(json.dumps(record, separators=(',', ':')))
    print(json.dumps(dict(sha256=sources)))


if __name__ == '__main__':
    main()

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
