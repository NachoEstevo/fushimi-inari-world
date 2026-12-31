"""Build the L-shaped extension around Shichijō and the north entrance of Kyoto Station."""
import argparse
import hashlib
import json
from pathlib import Path
from functools import lru_cache

import kyoto_north as osm
import kyoto_shosei
from kyoto_central_walk import walk, LEGS, START
from kyoto_plateau import records
from kyoto_plateau_archive import PROJECT, ARCHIVE, tiles

WEST, NORTH, EAST, SOUTH = -1724, -2830, osm.EAST, osm.SOUTH
BOUNDS = (WEST, NORTH, EAST, SOUTH)
TILES = tuple(52353600 + t for t in (70, 71, 72, 80, 81, 82, 90, 91, 92))
CACHE = osm.CACHE.with_name('central-osm.json')
BBOX = '34.9798,135.751,34.9938,135.7775'
SELECTORS = (*osm.SELECTORS, 'way[building][name]', 'way[leisure=park]', 'way[landuse=grass]',
             'way[amenity=parking]', 'node[highway=crossing]', 'node[highway=traffic_signals]',
             'node[railway=subway_entrance]', 'node[amenity=bus_station]', 'node[entrance][name]')
QUERY = (f'[out:json][timeout:50][date:"{osm.AS_OF}"];('
         + ''.join(f'{s}({BBOX});' for s in SELECTORS) + ');out body;>;out skel qt;')
KEEP = osm.KEEP | {'landuse', 'leisure', 'indoor', 'location', 'railway:track_ref'}
# Share a common boundary with Tōfukuji. A clipped point on that boundary
# belongs to both street segments, but the interior of every segment is unique.
RECTANGLES = ((WEST, NORTH, EAST, osm.NORTH), (WEST, osm.NORTH, osm.WEST, SOUTH))


def inside(x, z):
    return WEST <= x < EAST and NORTH <= z < SOUTH and (x < osm.WEST or z < osm.NORTH)


@lru_cache(None)
def point(x, z):
    return [round(x, 3), osm.elevation(x, z), round(z, 3)]


def terrain(bounds=BOUNDS):
    # Align with the base grid: every diagonal and boundary height must agree.
    west, north, east, south = bounds
    x0, z0 = west // 10 * 10, north // 10 * 10
    xs, zs = range(x0, east+10, 10), range(z0, south+10, 10)
    return dict(xmin=x0, zmin=z0, step=10, cols=len(xs), rows=len(zs),
                heights=[osm.elevation(x, z) for z in zs for x in xs])


def layer(tags):
    if 'highway' in tags:
        return 'paths'
    if 'railway' in tags:
        return 'rail'
    if tags.get('natural') == 'water' or 'waterway' in tags:
        return 'water'
    if tags.get('leisure') == 'park' or tags.get('landuse') == 'grass' or tags.get('amenity') == 'parking':
        return 'plots'


def parts(coords, area, rectangles=RECTANGLES):
    for left, top, right, bottom in rectangles:
        bounds = ((0, 1, left), (0, -1, right), (1, 1, top), (1, -1, bottom))
        runs = osm.clip_area(coords, bounds) if area else osm.clip_line(coords, bounds, ())
        for run in runs:
            if not area and (all(z == bottom for _, z, _ in run) or all(x == right for x, _, _ in run)):
                continue
            line = []
            for x, z, _ in run:
                p = point(x, z)
                if not line or line[-1] != p:
                    line.append(p)
            if len(line) >= (4 if area else 2):
                yield line


def street_survey(elements, bounds, rectangles, contains, keep=KEEP):
    nodes, ways = {}, {}
    result = dict(terrain=terrain(bounds), paths=[], rail=[], water=[], plots=[], pois=[])
    for item in elements:
        key = item['id']
        if item['type'] == 'way':
            ways[key] = item
        elif item['type'] == 'node':
            x, z = osm.xy(item['lat'], item['lon'])
            nodes[key] = (x, z, key)
            tags = {k: v for k, v in sorted(item.get('tags', {}).items()) if k in keep}
            if contains(x, z) and ('name' in tags or 'highway' in tags or 'railway' in tags):
                result['pois'].append(dict(id=f'node/{key}', tags=tags, point=point(x, z)))
    for key, way in ways.items():
        tags = {k: v for k, v in sorted(way.get('tags', {}).items()) if k in keep}
        group = layer(tags)
        if not group:
            continue
        ids = way['nodes']
        area = ids[0] == ids[-1] and (tags.get('natural') == 'water' or tags.get('area') == 'yes'
                                      or group == 'plots' or tags.get('railway') == 'platform')
        if group == 'plots' and not area:
            continue
        for number, line in enumerate(parts([nodes[i] for i in ids], area, rectangles), 1):
            suffix = '' if number == 1 else f'#{number}'
            result[group].append(dict(id=f'way/{key}{suffix}', tags=tags, points=line))
    return result, nodes, ways


def build(elements):
    result, nodes, ways = street_survey(elements, BOUNDS, RECTANGLES, inside)
    way_ids = [i for leg in LEGS.values() for i, _ in leg]
    line = walk(ways, {n: point(*nodes[n][:2]) for i in way_ids for n in ways[i]['nodes']})
    if line['walk'][0] != json.loads((osm.DEST / 'north.json').read_bytes())['walk'][-1]:
        raise ValueError('Hommachi street junction has moved')
    return {**result, **line}


def provenance(elements, survey, bounds, exclude, query, dem):
    digest = hashlib.sha256(json.dumps(elements, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
    return dict(bounds=bounds, exclude=exclude,
                units='metres, x east / z south, same origin as manifest.json',
                osm='© OpenStreetMap contributors · https://www.openstreetmap.org/copyright',
                databaseLicense='https://opendatacommons.org/licenses/odbl/1-0/',
                osmTimestamp=osm.AS_OF, endpoint=osm.ENDPOINT, query=query, sortedOsmElements=digest,
                gsi='国土地理院 標高タイルを加工して作成 · https://maps.gsi.go.jp/development/demtile.html',
                gsiSHA256={p.name: osm.digest(p) for p in dem},
                archive=ARCHIVE, dataset=PROJECT,
                counts={k: len(survey[k]) for k in ('paths', 'rail', 'plots', 'water', 'pois')})


def metadata(elements, survey):
    dem = [osm.RAW / f'gsi-dem-{osm.ZOOM}-{x}-6490.txt' for x in (14370, 14371)]
    exclude = osm.WEST, osm.NORTH, osm.EAST, osm.SOUTH
    return dict(**provenance(elements, survey, BOUNDS, exclude, QUERY, dem),
                walk=dict(start=START, wayAndExitNode=LEGS, lengthM=survey['length']),
                notes=['Ways clipped at both rectangles. Separate runs keep the way ID with a # suffix.',
                       'GSI elevations are terrain samples. Bridge decks and entrances are interpreted.'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true')
    parser.add_argument('--osm', type=Path, default=CACHE)
    args = parser.parse_args()
    raw = osm.source(args.osm, args.offline, QUERY)
    elements = sorted(raw['elements'], key=lambda e: (e['type'], e['id']))
    survey = build(elements)
    info = metadata(elements, survey)
    survey['shosei'], info['shosei'] = kyoto_shosei.read(args.offline)
    write_district(survey, info, TILES, BOUNDS, args.offline)


def write_district(survey, info, members, bounds, offline):
    print(json.dumps(survey, ensure_ascii=False, separators=(',', ':')))
    sources = {}
    for tile, xml in tiles(offline=offline, members=members):
        sources[tile] = hashlib.sha256(xml).hexdigest()
        for record in records(xml, bounds):
            print(json.dumps(record, separators=(',', ':')))
    print(json.dumps(dict(**info, cityGmlSHA256=sources), ensure_ascii=False))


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
