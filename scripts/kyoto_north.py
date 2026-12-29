"""Build Tōfukuji's northern road/rail/water strip. Offline after one OSM query."""
import argparse
from functools import lru_cache
import hashlib
import json
import math
from pathlib import Path
import sys
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'fushimi_inari' / 'scripts'))
from build_geography import OUT, RAW, ZOOM, latlon, pixel, xy

DEST = OUT / 'kyoto'
CACHE = ROOT / '.tmp' / 'north-kyoto' / 'north-osm.json'
WEST, NORTH, EAST, SOUTH = -700, -2062, 324, -1550
ENDPOINT = 'https://overpass-api.de/api/interpreter'
AS_OF = '2026-12-29T18:37:28Z'
# A halo about the study rectangle captures ways intersecting our border.
BBOX = '34.979,135.763,34.987,135.779'
SELECTORS = ('way[highway]', 'way[railway]', 'way[waterway]', 'way[natural=water]',
             'node[railway=station]', 'node[amenity=place_of_worship]', 'node[tourism]')
QUERY = f'[out:json][timeout:30][date:"{AS_OF}"];(' + ''.join(f'{s}({BBOX});' for s in SELECTORS) + ');out body;>;out skel qt;'
KEEP = set('highway railway waterway natural water amenity tourism foot access oneway:foot area '
           'service width est_width surface step_count layer level lanes name name:en bridge tunnel '
           'crossing crossing:markings covered footway incline sidewalk gauge ref public_transport'.split())
BRIDGE = 'way/223403504'
JR_APPROACH = (1284432121, 1284432122)  # Just south of z=-1550, still beside the station platforms.
HOMMACHI = (('way/57832384', 717498947, 2323032732), (BRIDGE, 2323032732, 2323032738),
            ('way/223403503', 2323032738, 303078573), ('way/28143347', 303078573, 10269525982))


def source(path, offline, query=QUERY):
    if not path.exists():
        if offline:
            raise FileNotFoundError(path)
        url = ENDPOINT + '?' + urllib.parse.urlencode({'data': query})
        req = urllib.request.Request(url, headers={'User-Agent': 'FushimiGeographyStudy/2.0'})
        with urllib.request.urlopen(req, timeout=65) as response:
            payload = response.read()
        parsed = json.loads(payload)
        if parsed.get('remark') or not parsed.get('elements'):
            raise ValueError('Incomplete Overpass extract')
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(payload)
    return json.loads(path.read_bytes())


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


# Use exactly the GSI tiles and bilinear convention of build_geography.py.
# The committed cache covers this entire expansion, including the halo.
@lru_cache(None)
def tile(tx, ty):
    path = RAW / f'gsi-dem-{ZOOM}-{tx}-{ty}.txt'
    return [row.split(',') for row in path.read_text().splitlines()]


def elevation(x, z):
    px, pz = pixel(*latlon(x, z))
    i, j = math.floor(px), math.floor(pz)
    total = 0.
    for u in (i, i + 1):
        for v in (j, j + 1):
            sample = tile(u // 256, v // 256)[v % 256][u % 256]
            if sample == 'e':
                raise ValueError(f'No GSI data at {x}, {z}')
            total += float(sample) * ((1 - abs(u - px)) * (1 - abs(v - pz)))
    return round(total, 2)


def terrain(base):
    step = base['step']
    assert base['xmin'] == WEST and base['zmin'] == SOUTH
    cols = math.ceil((EAST - WEST) / step) + 1
    rows = math.ceil((SOUTH - NORTH) / step) + 1
    top = SOUTH - (rows - 1) * step
    heights = [elevation(WEST + i * step, top + j * step) for j in range(rows) for i in range(cols)]
    if heights[-cols:] != base['heights'][:cols]:
        raise ValueError('Elevation seam diverges from the base map')
    return dict(xmin=WEST, zmin=top, step=step, cols=cols, rows=rows, heights=heights)


# A point is (x, z, OSM node id). Only created border points use negative IDs.
def intersection(a, b, t):
    if t <= 0:
        return a
    if t >= 1:
        return b
    return a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, None


def clip_line(points, bounds, occupied):
    """Clip every segment separately so a re-entry never joins across open space."""
    run = []
    for a, b in zip(points, points[1:]):
        edge = tuple(sorted((a[2], b[2])))
        lo, hi = 0., 1.
        for axis, sign, boundary in bounds:
            delta = sign * (b[axis] - a[axis])
            gap = sign * (boundary - a[axis])
            if delta > 0:
                lo = max(lo, gap / delta)
            elif delta < 0:
                hi = min(hi, gap / delta)
            elif gap > 0:
                hi = 0.
        if hi <= lo or edge in occupied:
            if run:
                yield run
                run = []
            continue
        start, end = intersection(a, b, lo), intersection(a, b, hi)
        if run and run[-1] != start:
            yield run
            run = []
        if not run:
            run.append(start)
        run.append(end)
    if run:
        yield run


def clip_area(points, bounds):
    """Preserve closed OSM riverbanks and railway platforms at tile edges."""
    ring = points[:-1]
    for axis, sign, boundary in bounds:
        if not ring:
            break
        clipped, a = [], ring[-1]
        for b in ring:
            if (sign * (a[axis] - boundary) < 0) != (sign * (b[axis] - boundary) < 0):
                clipped.append(intersection(a, b, (boundary - a[axis]) / (b[axis] - a[axis])))
            if sign * (b[axis] - boundary) >= 0:
                clipped.append(b)
            a = b
        ring = clipped
    if len(ring) >= 3:
        yield ring + [ring[0]]


def walk(paths):
    """Follow reviewed public streets north from Urasando without railway crossings."""
    indexed = {p['id']: p for p in paths}
    route = []
    for way, start, end in HOMMACHI:
        path = indexed[way]
        tags = path['tags']
        if (tags['highway'] != 'unclassified' or tags.get('foot', tags.get('access', 'yes')) != 'yes'
                or 'tunnel' in tags or ('bridge' in tags) != (way == BRIDGE)):
            raise ValueError(f'Recheck pedestrian access on {way}')
        i, j = [path['nodeIds'].index(n) for n in (start, end)]
        section = path['points'][min(i, j):max(i, j)+1]
        if i > j:
            section.reverse()
        if route and route[-1] != section[0]:
            raise ValueError(f'Disconnected Hommachi section {way}')
        route.extend(section[1:] if route else section)
    return route


def build(data):
    base = json.loads((OUT / 'features.json').read_bytes())
    original = {n: p for way in base['paths'] for n, p in zip(way['nodeIds'], way['points'])}
    occupied = {tuple(sorted(pair)) for way in base['paths'] for pair in zip(way['nodeIds'], way['nodeIds'][1:])}
    seen = {e['id'] for group in ('paths', 'water', 'pois') for e in base[group]}
    nodes, ways = {}, {}
    result = dict(terrain=terrain(json.loads((OUT / 'terrain.json').read_bytes())),
                  paths=[], rail=[], water=[], pois=[])
    for item in sorted(data['elements'], key=lambda e: (e['type'], e['id'])):
        key = item['id']
        tags = {k: v for k, v in sorted(item.get('tags', {}).items()) if k in KEEP}
        if item['type'] == 'way':
            ways[key] = (item['nodes'], tags)
        elif item['type'] == 'node':
            x, z = xy(item['lat'], item['lon'])
            nodes[key] = (x, z, key)
            if ('name' in tags and WEST <= x <= EAST and NORTH <= z <= SOUTH
                    and f'node/{key}' not in seen and tags.get('tourism') != 'viewpoint'):
                result['pois'].append(dict(id=f'node/{key}', tags=tags,
                                           point=[round(x, 3), elevation(x, z), round(z, 3)]))

    synthetic = 0
    for key, (ids, tags) in sorted(ways.items()):
        if f'way/{key}' in seen:
            continue
        group = 'paths' if 'highway' in tags else 'rail' if 'railway' in tags else 'water'
        points = [nodes[i] for i in ids]
        # The old extractor rejected every border-crossing way. Join the old
        # streets at their actual nodes, keeping the missing Hommachi trunk.
        south = -1060 if key == 223403503 else SOUTH + 100
        bounds = ((0, 1, WEST), (0, -1, EAST), (1, 1, NORTH), (1, -1, south))
        polygon = ids[0] == ids[-1] and (tags.get('natural') == 'water' or tags.get('area') == 'yes')
        runs = clip_area(points, bounds) if polygon else clip_line(points, bounds, occupied)
        part = 0
        for run in runs:
            if min(p[1] for p in run) >= SOUTH and key not in JR_APPROACH:
                continue
            coords, node_ids = [], []
            for x, z, nid in run:
                if nid is None:
                    synthetic -= 1
                    nid = synthetic
                point = [round(x, 3), elevation(x, z), round(z, 3)]
                if nid in original and original[nid] != point:
                    raise ValueError(f'OSM node {nid} changed since the base extract')
                if not coords or point != coords[-1]:
                    coords.append(point)
                    node_ids.append(nid)
            if len(coords) < (4 if polygon else 2):
                continue
            if polygon:
                node_ids[-1] = node_ids[0]
            part += 1
            suffix = '' if part == 1 else f'#{part}'
            result[group].append(dict(id=f'way/{key}{suffix}', tags=tags, points=coords, nodeIds=node_ids))
    # The base renderer intentionally omits bridges. Supply this deck to the expansion.
    result['paths'].insert(0, next(p for p in base['paths'] if p['id'] == BRIDGE))
    result['walk'] = walk(base['paths'] + result['paths'])
    return result


def metadata(result, data):
    inputs = [OUT / name for name in ('terrain.json', 'features.json')]
    inputs.extend(RAW / f'gsi-dem-{ZOOM}-{x}-6490.txt' for x in (14370, 14371))
    # Overpass server version and replication timestamp change even for a historical query.
    items = sorted(data['elements'], key=lambda e: (e['type'], e['id']))
    osm_hash = hashlib.sha256(json.dumps(items, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
    return dict(bounds=[WEST, NORTH, EAST, SOUTH], units='metres, x east / z south, same origin as manifest.json',
                osm='© OpenStreetMap contributors · ODbL · https://www.openstreetmap.org/copyright',
                osmTimestamp=AS_OF, endpoint=ENDPOINT, query=QUERY,
                gsi='国土地理院 標高タイルを加工して作成 · https://maps.gsi.go.jp/development/demtile.html',
                sha256={**{p.name: digest(p) for p in inputs}, 'sortedOsmElements': osm_hash},
                counts={k: len(result[k]) for k in ('paths', 'rail', 'water', 'pois')},
                walk=dict(wayIds=[part[0] for part in HOMMACHI], start=HOMMACHI[0][1], finish=HOMMACHI[-1][2],
                          lengthM=round(sum(map(math.dist, result['walk'], result['walk'][1:])), 2), bridge=BRIDGE),
                notes=['Border points have negative IDs and clipped parts use a # suffix.',
                       f'Only {BRIDGE} repeats a base path. Base rendering excludes this bridge.',
                       '100 m southern overlap for crossing ways and JR approaches, plus Hommachi way/223403503.',
                       'Ground elevations from GSI, not bridge deck or tunnel heights. Access tags retained.',
                       'OSM ways and named nodes only. Relations and unverified viewpoints omitted.'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--osm', type=Path, default=CACHE, help='Overpass JSON path (downloaded once if missing)')
    parser.add_argument('--offline', action='store_true')
    parser.add_argument('--check', action='store_true', help='Verify generated files without overwriting')
    args = parser.parse_args()
    data = source(args.osm, args.offline)
    result = build(data)
    info = metadata(result, data)
    for name, value in [('north.json', result), ('north-source.json', info)]:
        payload = json.dumps(value, ensure_ascii=False, separators=(',', ':')).encode()
        if args.check:
            if (DEST / name).read_bytes() != payload:
                raise ValueError(f'{name} differs. Review source and map changes before regenerating')
        else:
            DEST.mkdir(exist_ok=True)
            (DEST / name).write_bytes(payload)
    print(info['counts'])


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
