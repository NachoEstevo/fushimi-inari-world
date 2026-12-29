"""Pinned OSM junctions along the public walk, from the last Tōfukuji itinerary node."""
import math

START = 10269525982
# Each row names the OSM way and the node where the walker leaves it.
LEGS = {
    'shichijo': (
        (28143347, 2318140396), (911415875, 309117054),
        (28143348, 5265757256), (911415876, 5265757259),
        (911415877, 5265757261), (911415878, 5265757262),
        (911415879, 5265757263), (544764838, 303875134),
        (28595350, 303875137), (544764791, 5516594036),
        (577324035, 5534873581), (215674002, 315414330),
        (577324027, 5534873553), (589390901, 13403682598),
        (1461437922, 13403682592), (464715654, 2783197940),
        (370684036, 2783197951), (370684034, 2251555369),
        (273471646, 2783198020), (215690032, 2783198008),
        (370684040, 2251555418), (370684043, 2783198022),
    ),
    'kyoto_tower': (
        (361226625, 3657314293), (361226624, 3657314292),
        (273471596, 2251555360), (543097503, 5250324442),
        (543097506, 5250324443), (543097504, 2251555395),
        (273471658, 2251555334), (1119391785, 10238064585),
        (1119391783, 10238064584), (1119391782, 2783197984),
        (476035831, 4696959144), (1119391774, 10238064573),
        (1119391772, 10238064575), (1119391773, 10238064576),
        (1029915590, 3743790140), (370684032, 3743790139),
        (285051754, 2887434611), (536429009, 5196506202),
        (536429011, 2878759870), (284113831, 2878759869),
        (1119299575, 10236822916), (1119299574, 10236822912),
    ),
    'kyoto_station': (
        (1119299577, 2878759871), (284113832, 2878759872),
        (1583096175, 5196506166), (536429007, 5196506172),
    ),
}


def walk(ways, points):
    previous = START
    line, stops = [points[START]], {}
    for place, legs in LEGS.items():
        for key, end in legs:
            way = ways[key]
            tags = way['tags']
            bridge = key == 361226624
            if (tags.get('highway') not in ('footway', 'residential', 'unclassified')
                    or tags.get('foot', tags.get('access', 'yes')) not in ('yes', 'designated')
                    or tags.get('indoor') == 'yes' or 'tunnel' in tags
                    or tags.get('level', '0') != '0' or tags.get('area') == 'yes'
                    or tags.get('layer', '0') != ('1' if bridge else '0')
                    or tags.get('bridge', 'no') != ('yes' if bridge else 'no')):
                raise ValueError(f'Recheck walking access along way/{key}')
            ids = way['nodes']
            i, j = ids.index(previous), ids.index(end)
            step = 1 if i < j else -1
            if i == j or tags.get('oneway:foot') == ('yes' if step < 0 else '-1'):
                raise ValueError(f'Review pedestrian direction on way/{key}')
            line.extend(points[ids[k]] for k in range(i + step, j + step, step))
            previous = end
        stops[place] = len(line) - 1
    return dict(walk=line, stops=stops, length=round(sum(math.dist(a, b) for a, b in zip(line, line[1:])), 2))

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
