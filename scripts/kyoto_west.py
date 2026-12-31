"""Build the two connected strips around Tō-ji and Umekōji Park."""
import argparse
from pathlib import Path

import kyoto_north as osm
import kyoto_central as city

WEST, NORTH, EAST, SOUTH = -3004, -3086, osm.WEST, -1038
BOUNDS = (WEST, NORTH, EAST, SOUTH)
EXCLUDE = (city.WEST, NORTH, EAST, city.SOUTH)
RECTANGLES = ((WEST, NORTH, city.WEST, SOUTH), (city.WEST, city.SOUTH, EAST, SOUTH))
TILES = (52353569, 52353579, 52353589, 52353599, 52353660, 52353661, 52353662,
         52353670, 52353671, 52353672, 52353680, 52353690)
CACHE = osm.CACHE.with_name('west-osm.json')
BBOX = '34.9755,135.7384,34.9960,135.7662'
SELECTORS = (*city.SELECTORS, 'way[historic]', 'way[amenity=place_of_worship]',
             'node[shop][name]', 'node[amenity=restaurant][name]', 'way[leisure=garden]',
             'node[natural=tree]')
QUERY = (f'[out:json][timeout:55][date:"{osm.AS_OF}"];('
         + ''.join(f'{s}({BBOX});' for s in SELECTORS) + ');out body;>;out skel qt;')
DEM = [osm.RAW / f'gsi-dem-{osm.ZOOM}-{x}-{y}.txt'
       for x in (14369, 14370) for y in (6489, 6490)]
KEEP = city.KEEP | {'historic', 'shop'}
OUTLINES = {
    'nishi': (99182202, 99182209, 99182224, 99182270, 99182275, 99182283, 99182315, 99182436,
              99182450, 99182460, 99182465, 99182469, 99182498, 159312671, 372432409, 372432518,
              372433070, 372460724, 1244556444),
    'umekoji': (191034998, 191035001, 279961174, 370376517, 502499223, 806686431, 1164606457),
    'toji': (187657226, 187657231, 187657220, 187657241, 193060511, 359942608, 359935527,
             359943334, 363771635, 359830710, 187657225, 1551357036, 359896810),
}


def inside(x, z):
    return WEST <= x < EAST and NORTH <= z < SOUTH and (x < city.WEST or z >= city.SOUTH)


def build(elements):
    raw, nodes, ways = city.street_survey(elements, BOUNDS, RECTANGLES, inside, KEEP)
    for precinct, ids in OUTLINES.items():
        raw[precinct] = [
            dict(id=f'way/{i}', points=[city.point(*nodes[k][:2]) for k in ways[i]['nodes']])
            for i in ids
        ]
    raw['trees'] = [
        [round(x, 2), round(z, 2)]
        for item in elements if item['type'] == 'node' and item.get('tags', {}).get('natural') == 'tree'
        for x, z, _ in [nodes[item['id']]] if inside(x, z)
    ]
    return raw


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true')
    parser.add_argument('--osm', type=Path, default=CACHE)
    args = parser.parse_args()
    raw = osm.source(args.osm, args.offline, QUERY)
    elements = sorted(raw['elements'], key=lambda e: (e['type'], e['id']))
    survey = build(elements)
    info = city.provenance(elements, survey, BOUNDS, EXCLUDE, QUERY, DEM)
    info['notes'] = ['Clipped to the western and southern strips. Separate runs keep a # suffix.',
                     'GSI samples represent the terrain, not the height of bridges or train platforms.']
    city.write_district(survey, info, TILES, BOUNDS, args.offline)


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
