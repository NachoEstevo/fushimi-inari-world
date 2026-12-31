"""Release independent sets of streamed city blocks around central Kyoto."""
import argparse
from pathlib import Path

import kyoto_north as osm
import kyoto_central as city

GOJO = (-1724, -4622, 324, -2830)
HIGASHIYAMA = (324, -4622, 1604, -2062)
# Longitude 135°45′ crosses into the sixth secondary mesh. North of
# latitude 35° the third subdivision starts again in the next mesh row.
DISTRICTS = {
    'gojo': (GOJO, '34.991,135.752,35.010,135.778',
             (52353690, 52353691, 52353692, 52354600, 52354601, 52354602,
              52354610, 52354611, 52354612)),
    'higashiyama': (HIGASHIYAMA, '34.984,135.774,35.010,135.792',
                    (52353682, 52353683, 52353692, 52353693, 52354602, 52354603,
                     52354612, 52354613)),
    'sanjo': ((-1724, -5902, 324, -4622), '35.007,135.752,35.022,135.778',
              (52354610, 52354611, 52354612, 52354620, 52354621, 52354622)),
    'okazaki': ((324, -5902, 2372, -4622), '35.007,135.775,35.022,135.800',
                (52354612, 52354613, 52354622, 52354623)),
    'nijo': ((-3004, -5902, -1724, -3086), '34.993,135.738,35.022,135.755',
             (52353599, 52353690, 52354509, 52354600, 52354519, 52354610, 52354529, 52354620)),
    'gyoen': ((-1724, -7438, 324, -5902), '35.019,135.752,35.0355,135.778',
              (52354620, 52354621, 52354622, 52354630, 52354631, 52354632,
               52354640, 52354641, 52354642)),
}
DEM = {
    'gojo': ((14370, 14371), (6489, 6490)), 'higashiyama': ((14371,), (6489, 6490)),
    'sanjo': ((14370, 14371), (6488, 6489)), 'okazaki': ((14371, 14372), (6488, 6489)),
    'nijo': ((14369, 14370), (6488, 6489)), 'gyoen': ((14370, 14371), (6487, 6488)),
}
SELECTORS = (*city.SELECTORS, 'way[historic]', 'way[amenity=place_of_worship]',
             'node[shop][name]', 'node[amenity=restaurant][name]', 'way[leisure=garden]',
             'node[natural=tree]', 'way[tourism]', 'way[man_made=bridge]', 'node[historic]')
KEEP = city.KEEP | {'historic', 'shop', 'man_made', 'roof:shape'}
KIYOMIZU = (
    102164570, 102164574, 102164575, 102164579, 102164583, 102164586, 102164588,
    102164590, 102164595, 102164600, 102164608, 102164614, 102164620, 102164630,
    102164632, 102164633, 102164635, 102164636, 102164637, 102164638, 102164639,
    102164640, 102164641, 333894527, 333894528, 336641105, 336641107, 337096697,
    337096703, 337096704, 337167553, 339103573, 339104196, 339178057, 339178060,
    339184175, 339230948, 339230950, 339276330, 339276332, 339350888, 339352245,
    340294693, 340394619, 542291610,
)
YASAKA = (
    88108386, 88108391, 88108397, 88108402, 105449683, 105449709, 288051700,
    288051736, 288051766, 288051962, 328903217, 328903218, 328903219, 328903220,
    328903221, 328903222, 328903229, 328903333, 328903334, 328903335, 328903336,
    328903337, 328903338, 328903339, 328903340, 328903341, 328903342, 455316049,
    455316058,
)
MARUYAMA = (
    536115197, 479716137, 479716144, 479716145, 479716146, 479716147, 479716150,
    328903227, 328903314, 328903292,
)
CHIONIN = (
    88108403, 171683184, 171683185, 171683187, 171683188, 186983976, 191036774,
    191036871, 191037063, 328903259, 428018310, 429300322, 429820331, 455947749, 456122941,
    456122962, 479511412,
)
KENNINJI = (
    338084496, 356056329, 356056331, 356056565, 356056650, 356063985, 356307116,
    356308490, 356313007, 356313008, 356313011, 356313013, 356318684, 356318690,
    356687119, 356692070, 356692895, 456789061, 456789062, 456789063, 485918642,
    485918643, 760889237, 760890617, 761356650,
)
KODAIJI = (
    186984769, 186984801, 191037928, 522959927, 522959932, 522959936, 522959940, 522959941,
    522959942, 522959943, 527257237, 527257253, 527257255, 541086517, 541086527, 541086530,
    541086532, 541086534, 541086536, 541086546, 541086554, 542345547, 542345549, 542345552,
    542345553, 542345557, 542345560, 553267097, 653725966, 653725967, 653725971, 664765012,
    664765804, 664766455, 665567895, 759391880, 763917457, 801400579, 801400580, 801400582,
)
HEIAN = (
    619903245, 100398421, 100297083, 426155034, 426155035, 426155037, 426155040,
    426155043, 426155048, 426155050, 426155053, 427050639, 100398415, 302283151,
    100398402, 1148963711, 100602502,
)
NANZENJI = (
    352013907, 300890350, 190876301, 190876449, 292177687, 292177735, 316169274,
    759344533, 755382596, 300894041, 316390188, 229425835, 289632938,
)
CASTLE = (
    57111281, 99019130, 99019131, 99019133, 99019140, 99019143, 99019151,
    99019156, 99019157, 99019161, 99019168, 99019169, 99019171, 99019173,
    99019175, 99019176, 99019177, 99404066, 99404069, 99404072, 99404079,
    99404083, 99404084, 99404092, 99404104, 99404109, 99444878, 108448799,
    157258321, 187143475, 368703891, 368703894, 368703897, 368703898, 368703900,
    368703908, 368703911, 368703912, 369449408, 369449409, 369449410, 369615119,
    369615121, 369615123, 369615130, 369784217, 370314424, 370314425, 370314428,
    370314430, 370314431, 370314432, 370314433, 370314436, 370314437, 373568102,
    373569636, 378324106, 380186444, 380186446, 380186449, 380186455, 380187376,
    381440782, 381457969, 381457971, 381457974, 381459809, 381459810, 687790460,
    783557445, 784083622, 817810853, 817810855, 817810859, 818403678, 818403681,
    818403691, 818403694, 819815459, 1414650805, 1414709422, 1414709438, 1414709454,
    1414709483, 1414709485, 1414709489, 1414709490, 1414711373, 1415361476, 1415361477,
    1415374395,
)
NIJOSTATIONS = (
    99504362, 157514883, 160731953, 162041368, 162041381, 162566050, 425707377,
    1281420023, 1281420024, 1281420025, 1281423668, 1281423669,
)
RIVERBEDS = (
    312601584, 205301504,
)
PONDS = (
    554909347, 582137058, 584180577, 584180575, 582137056, 551401517, 551401516,
    99350856, 551406397, 554985075, 551401518, 628012856, 628012852,
)
OUTLINES = {
    'gyoen': dict(riverbeds=RIVERBEDS, ponds=PONDS),
    'nijo': dict(castle=CASTLE, nijoStations=NIJOSTATIONS),
    'okazaki': dict(heian=HEIAN, nanzenji=NANZENJI),
    'higashiyama': dict(kiyomizu=KIYOMIZU, yasaka=YASAKA, maruyama=MARUYAMA, chionin=CHIONIN,
                        kodaiji=KODAIJI),
    'gojo': dict(gion=(273471468, 288051613, 425662848, 546580433, 546580443, 1232496244),
                 kenninji=KENNINJI),
}


# Untagged member ways of water multipolygons are not selected by
# way[natural=water]. Include the moat, islands and both river arms.
WATER_MEMBERS = {
    'nijo': (99019156, 99019169, 108448799, 369449408, 369449409, 369449410,
             687790460, 817810859, 1415361476, 1415361477),
    'gyoen': (312601584, 205301504, 554909347, 582137058, 584180577, 584180575, 582137056,
              551401517, 551401516, 99350856, 551406397, 554985075, 551401518, 628012856, 628012852),
}


def extract(name, path, offline):
    _, bbox, _ = DISTRICTS[name]
    selectors = SELECTORS
    if name not in ('gojo', 'higashiyama'):
        selectors += ('way[barrier=wall]', 'way[water]', 'way[landuse=recreation_ground]',
                      'way[building=temple]', 'way[building=castle]', 'way[amenity=theatre]')
    members = WATER_MEMBERS.get(name, ())
    extra = f'way(id:{",".join(map(str, members))});' if members else ''
    query = (f'[out:json][timeout:55][date:"{osm.AS_OF}"];('
             + ''.join(f'{s}({bbox});' for s in selectors) + extra + ');out body;>;out skel qt;')
    raw = osm.source(path or osm.CACHE.with_name(name + '-osm.json'), offline, query)
    return sorted(raw['elements'], key=lambda e: (e['type'], e['id'])), query


def build(name, elements, query):
    bounds, _, _ = DISTRICTS[name]
    left, top, right, bottom = bounds

    def inside(x, z):
        return left <= x < right and top <= z < bottom

    survey, nodes, ways = city.street_survey(elements, bounds, (bounds,), inside, KEEP)
    for site, ids in OUTLINES.get(name, {}).items():
        survey[site] = [
            dict(id=f'way/{i}', points=[city.point(*nodes[k][:2]) for k in ways[i]['nodes']])
            for i in ids
        ]
    # A bus crossing the district seam on Shijo must keep the same driver,
    # speed and place in line through the bend at Yasaka. Only the moving
    # vehicles use these uncut ways. Street meshes remain clipped tiles.
    if name == 'gojo':
        survey['traffic'] = [
            dict(id=f'way/{i}', points=[city.point(*nodes[k][:2]) for k in ways[i]['nodes']])
            for i in (854442449, 58413931, 854442455, 550582599, 550582598)
        ]
    survey['trees'] = [
        [round(x, 2), round(z, 2)]
        for item in elements if item['type'] == 'node' and item.get('tags', {}).get('natural') == 'tree'
        for x, z, _ in [nodes[item['id']]] if inside(x, z)
    ]
    columns, rows = DEM[name]
    dem = [osm.RAW / f'gsi-dem-{osm.ZOOM}-{x}-{y}.txt' for x in columns for y in rows]
    info = city.provenance(elements, survey, bounds, (), query, dem)
    info['notes'] = ['Buildings are assigned to the district containing the centre of their footprint.',
                     'Terrain heights do not represent elevated decks, stairs or roofs.']
    return survey, info


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('district', choices=DISTRICTS)
    parser.add_argument('--offline', action='store_true')
    parser.add_argument('--osm', type=Path)
    args = parser.parse_args()
    elements, query = extract(args.district, args.osm, args.offline)
    survey, info = build(args.district, elements, query)
    bounds, _, members = DISTRICTS[args.district]
    city.write_district(survey, info, members, bounds, args.offline)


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
