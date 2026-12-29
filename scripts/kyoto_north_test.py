"""Network-free checks for the published Tōfukuji extract and clipping operations."""
import json
import math
import unittest

from kyoto_north import BRIDGE, DEST, EAST, JR_APPROACH, NORTH, OUT, SOUTH, WEST
from kyoto_north import clip_area, clip_line, digest, terrain, walk


def pairs(seq):
    return zip(seq, seq[1:])


def crosses(a, b, c, d):
    def side(s, t, p):
        return (t[0] - s[0]) * (p[2] - s[2]) - (p[0] - s[0]) * (t[2] - s[2])
    return side(a, b, c) * side(a, b, d) < 0 and side(c, d, a) * side(c, d, b) < 0


class NorthClipTest(unittest.TestCase):
    bounds = ((0, 1, 0), (0, -1, 10), (1, 1, 0), (1, -1, 10))

    def test_reentry_and_base_overlap_preserve_breaks(self):
        points = [(-3, 3, 1), (12, 3, 2), (12, 7, 3), (8, 7, 4), (5, 7, 5), (1, 7, 6)]
        self.assertEqual(list(clip_line(points, self.bounds, {(4, 5)})), [
            [(0, 3, None), (10, 3, None)],
            [(10, 7, None), (8, 7, 4)],
            [(5, 7, 5), (1, 7, 6)],
        ])

    def test_polygons_keep_their_ring_at_boundary(self):
        points = [(-4, 1, 1), (8, 1, 2), (8, 8, 3), (-4, 8, 4), (-4, 1, 1)]
        self.assertEqual(list(clip_area(points, self.bounds)), [[
            (0, 1, None), (8, 1, 2), (8, 8, 3), (0, 8, None), (0, 1, None),
        ]])


class NorthExtractTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.base = json.loads((OUT / 'features.json').read_bytes())
        cls.north = json.loads((DEST / 'north.json').read_bytes())
        cls.meta = json.loads((DEST / 'north-source.json').read_bytes())

    def test_gsi_overlap_and_extents(self):
        old = json.loads((OUT / 'terrain.json').read_bytes())
        grid = self.north['terrain']
        self.assertEqual(grid, terrain(old))
        self.assertEqual(grid['heights'][-grid['cols']:], old['heights'][:grid['cols']])
        self.assertEqual((grid['xmin'], grid['zmin'], grid['step']), (-700, -2070, 10))
        self.assertEqual((grid['cols'], grid['rows']), (104, 53))
        self.assertEqual(self.meta['bounds'], [WEST, NORTH, EAST, SOUTH])
        for name in ('features.json', 'terrain.json'):
            self.assertEqual(self.meta['sha256'][name], digest(OUT / name))

    def test_base_seam_and_unique_segments(self):
        for group, count in self.meta['counts'].items():
            self.assertEqual(len(self.north[group]), count)
        base = {p['id']: p for p in self.base['paths']}
        self.assertEqual(self.north['paths'][0], base[BRIDGE])
        self.assertTrue(all(p['id'] not in base for p in self.north['paths'][1:]))
        existing = {n: p for w in base.values() for n, p in zip(w['nodeIds'], w['points'])}
        shared = set()
        occupied = {tuple(sorted(e)) for w in base.values() for e in pairs(w['nodeIds'])}
        for way in self.north['paths'][1:] + self.north['rail']:
            self.assertEqual(len(way['nodeIds']), len(way['points']))
            for node, point in zip(way['nodeIds'], way['points']):
                x, y, z = point
                self.assertTrue(WEST <= x <= EAST and NORTH <= z)
                if way['id'] != 'way/223403503':
                    self.assertLessEqual(z, SOUTH + 100)
                if node in existing:
                    self.assertEqual(point, existing[node])
                    shared.add(node)
            for edge in pairs(way['nodeIds']):
                key = tuple(sorted(edge))
                self.assertNotIn(key, occupied)
                occupied.add(key)
        self.assertGreaterEqual(len(shared), 30)

    def test_public_hommachi_walk(self):
        roads = self.base['paths'] + self.north['paths']
        route = self.north['walk']
        self.assertEqual(walk(roads), route)
        self.assertLessEqual(route[-1][2], SOUTH - 300)
        self.assertGreater(route[0][2], -100)
        self.assertAlmostEqual(sum(math.dist(a, b) for a, b in pairs(route)), self.meta['walk']['lengthM'], places=2)
        rails = [r for r in self.north['rail'] if r['tags']['railway'] == 'rail']
        for a, b in pairs(route):
            self.assertLess(b[2], a[2])
            self.assertLess(abs(b[1] - a[1]), .11 * math.hypot(b[2] - a[2], b[0] - a[0]))
            self.assertFalse(any(crosses(a, b, c, d) for r in rails for c, d in pairs(r['points'])))
        restricted = [w for w in self.north['paths'] if w['tags'].get('access') == 'private']
        self.assertTrue(any('incline' in w['tags'] for w in restricted))
        changed = dict(roads[-1], id=BRIDGE, tags={'highway': 'unclassified', 'access': 'private'})
        with self.assertRaisesRegex(ValueError, 'pedestrian access'):
            walk(roads + [changed])

    def test_station_platforms_and_approaches(self):
        rail = self.north['rail']
        platforms = [r for r in rail if r['tags']['railway'] == 'platform']
        self.assertEqual(len(platforms), 4)
        self.assertTrue(all(p['points'][0] == p['points'][-1] for p in platforms))
        for key in JR_APPROACH:
            way = next(r for r in rail if r['id'] == f'way/{key}')
            self.assertEqual(way['tags']['gauge'], '1067')
            self.assertGreater(max(p[2] for p in way['points']), -1510)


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
