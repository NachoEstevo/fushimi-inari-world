"""Offline checks for access, clipping, terrain and the Shichijō extension."""
import json
import math
import unittest
from unittest.mock import patch

import kyoto_central as city
import kyoto_shosei
from kyoto_central_walk import LEGS, START, walk
from kyoto_north import DEST, digest, RAW


class JunctionTest(unittest.TestCase):
    def sample(self, **overrides):
        ways = {100: dict(nodes=[3, 2, START], tags={'highway': 'footway', **overrides}),
                200: dict(nodes=[3, 4], tags={'highway': 'residential'})}
        points = {START: [0, 0, 0], 2: [1, 0, 0], 3: [2, 0, 0], 4: [2, 3, 4]}
        with patch('kyoto_central_walk.LEGS', {'a': [(100, 3)], 'b': [(200, 4)]}):
            return walk(ways, points)

    def test_reverse_part_preserves_every_junction_once(self):
        path = self.sample(**{'oneway:foot': '-1'})
        self.assertEqual(path['length'], 7)
        self.assertEqual(path['stops'], {'a': 2, 'b': 3})
        self.assertEqual(path['walk'][1], [1, 0, 0])

    def test_recheck_access_if_a_source_changes(self):
        for key, tag in [('access', 'private'), ('foot', 'no'), ('indoor', 'yes'),
                         ('highway', 'construction'), ('oneway:foot', 'yes'), ('tunnel', 'yes'),
                         ('bridge', 'yes'), ('area', 'yes'), ('level', '1'), ('layer', '-1')]:
            with self.subTest(key=key), self.assertRaises(ValueError):
                self.sample(**{key: tag})

    def test_clipping_excludes_tofukuji_but_keeps_both_sides_of_the_seam(self):
        self.assertFalse(city.inside(-700, -2062))
        self.assertTrue(city.inside(-700.01, -2062))
        self.assertTrue(city.inside(-700, -2062.01))
        line = [(-730, -2100, 1), (-730, -2020, 2), (-670, -2020, 3)]
        a, b = city.parts(line, False)
        self.assertEqual(a[-1], b[0])
        self.assertEqual(a[-1][2], -2062)
        self.assertEqual(b[-1][0], -700)
        shared = [(-799, -2062, 1), (-713, -2062, 2)]
        self.assertEqual(len(list(city.parts(shared, False))), 1)


class ReleaseTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.info = json.loads((DEST / 'central/source.json').read_bytes())
        cls.survey = json.loads((DEST / 'central/survey.json').read_bytes())

    def test_terrain_matches_the_checked_in_gsi_tiles(self):
        for name, expected in self.info['gsiSHA256'].items():
            self.assertEqual(digest(RAW / name), expected)
        self.assertEqual(city.terrain(), self.survey['terrain'])

    def test_shosei_has_closed_banks_and_four_islands_without_duplicate_objects(self):
        area = self.survey['shosei']
        pond = area['pond']
        self.assertEqual(self.info['shosei']['query'], kyoto_shosei.QUERY)
        self.assertEqual(self.info['shosei']['pond'], 'relation/14745343')
        self.assertEqual(len(pond['inner']), 4)
        for edge in [area['garden'], pond['outer'], *pond['inner']]:
            self.assertEqual(edge[0], edge[-1])
            self.assertTrue(all(a != b for a, b in zip(edge, edge[1:])))
        for island in pond['inner']:
            self.assertTrue(kyoto_shosei.within(island[0], pond['outer']))
        self.assertEqual(len({way['id'] for way in area['items']}), len(area['items']))
        self.assertTrue(all(kyoto_shosei.within((t['x'], t['z']), area['garden']) for t in area['trees']))

    def test_itinerary_follows_published_way_ids_and_connects_hommachi(self):
        north = json.loads((DEST / 'north.json').read_bytes())
        route = self.survey['walk']
        stops = self.survey['stops']
        self.assertEqual(route[0], north['walk'][-1])
        self.assertEqual(list(stops), list(LEGS))
        self.assertEqual(stops['kyoto_station'], len(route) - 1)
        self.assertEqual(self.info['walk']['wayAndExitNode'], json.loads(json.dumps(LEGS)))
        # The first 140 m are still on the Tōfukuji survey.
        keys = {p['id'] for data in (north, self.survey) for p in data['paths']}
        for legs in LEGS.values():
            for way, _ in legs:
                self.assertIn(f'way/{way}', keys)
        length = round(sum(math.dist(a, b) for a, b in zip(route, route[1:])), 2)
        self.assertEqual(length, self.info['walk']['lengthM'])
        self.assertTrue(1800 < length < 1820)

    def test_published_runs_stay_inside_the_two_rectangles(self):
        for layer in ('paths', 'rail', 'water', 'plots'):
            records = self.survey[layer]
            self.assertEqual(len(records), self.info['counts'][layer])
            self.assertEqual(len(records), len({p['id'] for p in records}))
            for record in records:
                points = record['points']
                self.assertTrue(any(all(w <= x <= e and n <= z <= s for x, _, z in points)
                                    for w, n, e, s in city.RECTANGLES), record['id'])
                self.assertTrue(all(a != b for a, b in zip(points, points[1:])))


if __name__ == '__main__':
    unittest.main()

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
