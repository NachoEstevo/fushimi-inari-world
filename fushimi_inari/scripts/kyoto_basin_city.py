"""Offline cylindrical view of inferred Kyoto blocks beyond the surveyed facades.

Coordinates are metres west and south of the lookout. Streets, massing and
lights are an interpretation of the valley viewed from the lookout.
No geometry, allocation or extra passes in the running viewer.
"""
import math
import random


# Inferred spacing and starting points along the two local grid axes.
SOUTH_STEP, SOUTH_OFFSET = 787, 332.5
WEST_STEP, WEST_OFFSET = 643, 210.5


def south_shift(west):
    return .058 * west + 27 * math.sin(west / 525)


def west_shift(south):
    return -.058 * south + 18 * math.sin(south / 368)


def mix(a, b, k):
    return tuple(int(x + (y - x) * k) for x, y in zip(a, b))


def paint_city(pixels, width, sky, eye, time):
    night, gold = time == 2, time == 1
    scale = width / math.pi
    rise = eye - 25
    rng = random.Random(18734)
    rand = rng.random
    horizon = [(198, 211, 218), (246, 176, 138), (64, 70, 94)][time]
    town = [(91, 108, 123), (82, 66, 94), (16, 28, 52)][time]
    grove = [(47, 85, 78), (60, 54, 73), (12, 22, 37)][time]
    paving = [(165, 165, 157), (202, 127, 90), (95, 69, 57)][time]
    windows = [(253, 185, 109), (255, 218, 151), (168, 212, 247)]
    bottom = sky + 145
    lamps = {}

    def put(x, y, color, value=0):
        if not (0 <= x < width and 0 <= y < bottom):
            return
        idx = y * width + x
        lamps.pop(idx, None)  # a nearer roof may cover an entire street
        p = idx * 4
        for ch in range(3):
            pixels[p + ch] = max(0, min(255, color[ch] + value))
        pixels[p + 3] = 255

    def lamp(x, y, tint, strength):
        if 0 <= x < width and sky + 3 < y < bottom:
            lamps[y * width + x] = (windows[tint], strength)

    headings = [(math.cos(a), math.sin(a)) for a in
                ((x+.5)/scale - math.pi*.5 for x in range(width))]

    # Two nearly orthogonal sets of avenues. Perspective narrows them at
    # distance. Smaller side streets break up the regularity of each ward.
    def ground(x, depth):
        c, s = headings[x]
        west, south = depth * c, depth * s
        across = south + south_shift(west)
        along = west + west_shift(south)
        u = abs((across - SOUTH_OFFSET + SOUTH_STEP/2) % SOUTH_STEP - SOUTH_STEP/2)
        v = abs((along - WEST_OFFSET + WEST_STEP/2) % WEST_STEP - WEST_STEP/2)
        park = math.sin(.006 * along - .003 * across) + math.cos(.011 * across)
        beat = math.cos(along * .013) * math.sin(across * .007)
        return u, v, park, beat

    def slate(x, y):
        return math.cos(x*.042 + y*.19) + math.sin(.082*x-y*.11) < -.1

    # Street beds and individual pools of warm or cool light. On a shallow
    # sightline, even a broad cross street can cover less than one pixel.
    # A one-pixel filter preserves the distant light without widening its road.
    for y in range(sky + 7, bottom):
        depth = rise * scale / (y - sky)
        k = min(1, (y - sky) / 96) ** .51
        base = mix(horizon, town, k)
        lamp_width = max(4, .68 * depth / scale)
        for x in range(width):
            u, v, park, beat = ground(x, depth)
            across = v * rise / depth
            road = u < 21 or v < 21 or across < lamp_width * .68
            color = mix(base, paving, .78*k) if road else base
            if park > 1.19 and not road:
                color = mix(base, grove, .9*k)
            put(x, y, color, int((rand()-.52) * (8 if night else 26)))
            if (u < 23 and abs(u - 14) < lamp_width) or across < lamp_width*.68:
                if rand() < (.56 if u < 23 else .34):
                    lamp(x, y, 2 if rand() < .19 else 0, .48+.47*rand())

    # Place a varied building frontage along each narrow depth slice,
    # projecting physical spans onto the cylinder. Depth order keeps the
    # road lights behind the buildings and windows off sloped roofs.
    row = sky + 9.
    while row < bottom:
        depth = rise * scale / (row - sky)
        px_per_m = scale / depth
        k = min(1, (row - sky) / 96) ** .55
        base = mix(horizon, town, k)
        x = -2
        while x < width:
            u, v, park, beat = ground(max(0, x), depth)
            # Long low rows interrupted by occasional apartment blocks.
            block = rand() < .074 + (.092 if min(u, v) < 115 else 0)
            metres = (16 + 30*rand()) if block else (7 + 12*rand())
            span = max(2, round(metres*px_per_m))
            mid = min(width-1, max(0, x + span//2))
            u, v, park, beat = ground(mid, depth)
            if u < 22 + metres*.34 or v < 22:
                x += max(1, span//3)
                continue
            foot = round(row + px_per_m*5*rand())
            if park > 1.19:
                shade = int((rand()-.4)*(9 if night else 28))
                green = mix(base, grove, .95)
                r = min(7, max(1, round((6+rand()*8)*px_per_m)))
                for j in range(span):
                    leaf = round(r * (.9 + rand()*.35 - .25*abs(2*j/span-1)))
                    for h in range(leaf):
                        put(x+j, foot-h, green, shade + (8 if not night and h==leaf-1 else 0))
                x += span
                continue
            levels = 4 + int(rand()*6) if block else (2 if rand() < .73 else 3)
            height = max(2, round(px_per_m*levels*3.45))
            width_side = round(span*(.12+.28*rand()))
            left = headings[mid][1] > 0
            top = foot - height
            hip = 0 if block else round(span * (.07 + .15*rand()))
            depth_px = max(1, round(px_per_m * metres * (row-sky) / scale))
            # A cool street side in shadow with occasional warm plaster.
            house = mix(base, (208, 164, 126), .17 if rand() < .2 and not night else 0)
            shade = int((rand()-.48)*(15 if night else 65)*k + beat*(4 if night else 14))
            rim = (6 if night else 23 if gold else 19) + int((rand()-.5)*16*k)
            light = mix(house, (251, 164, 108), k*.28) if gold else house
            if not block and slate(mid, row):
                light = mix(light, (30, 50, 68), .25)
            for j in range(span):
                side = (j if left else span-1-j) < width_side
                crown = top - int(hip*(1-abs(2*j/span - 1)))
                for h in range(crown-depth_px, foot+1):
                    if h < crown:
                        put(x+j, h, light, shade + rim)
                    else:
                        tint = (6 if night else 24) if side else 0
                        put(x+j, h, house, shade-tint-(3 if night else 12))
            if block and span >= 7:
                # Setbacks and small rooftop plant interrupt a flat cornice.
                for j in range(span//3, span//2):
                    put(x+j, top-depth_px-1, house, shade)
                    if span > 12:
                        put(x+j, top-depth_px-2, light, shade+rim)
            occupancy = .26 + beat*.15 + (.23 if block else 0)
            pitch = max(2, round(4.8*px_per_m))
            for h in range(top+1, foot, max(2, round(px_per_m*3.45))):
                warm, filled = rand(), rand()
                for j in range(1, span-1, pitch):
                    energy = rand()
                    if energy < occupancy and (block or filled < .45):
                        tint = 2 if warm < .26 else 1 if warm < .45 else 0
                        lamp(x+j, h, tint, .29+.67*(1-energy))
                    elif span >= 8:
                        put(x+j, h, house, shade-(12 if night else 37))
            x += span + int(rand()*px_per_m*4)
        row += max(1, 21*px_per_m*(row-sky)/scale)

    # At this grazing angle a roadway can vanish under a single row of
    # pixels. Recover its filtered illumination in projection, with the
    # roof rhythm interrupting the street lamps. A district is bright only
    # near a crossing or a continuous length of shop windows.
    streets(pixels, width, sky, rise, time, lamps, rng)

    # A low veil draws the farthest roofs into the toe of the GSI ridges.
    for y in range(sky-1, sky+56):
        toe = min(1, (y-sky+1)/8)
        haze = min(1, (sky+56-y)/44)**2 * (.52 if night else .57) * toe
        for x in range(width):
            i = (width*y+x)*4
            for ch in range(3):
                pixels[i+ch] += int((horizon[ch]-pixels[i+ch])*haze)

    # Cool residential pockets and warmer commercial stretches. The intervals
    # are longer horizontally because the view compresses streets in depth.
    if time:
        for y in range(sky+10, bottom):
            weight = min(1, (y-sky-10)/24)
            for x in range(width):
                wave = math.sin(.036*x+.031*y)*math.cos(.179*y+.013*x)
                strength = max(0, wave+.52*math.sin(.069*x-.128*y)-.33)*weight
                i = (y*width+x)*4
                pixels[i] = min(255, pixels[i]+int(33*strength))
                pixels[i+1] = min(255, pixels[i+1]+int(15*strength))

    # Small discontinuous glows, strongest where neighboring lamps share an
    # intersection. The same emission sites persist under the sunset grade.
    for idx, (color, strength) in lamps.items():
        y, x = divmod(idx, width)
        fade = min(1, (y-sky)/50)
        level = strength * (.29+.71*fade)
        if not night:
            level *= .86 if gold else .07
        p = idx*4
        for ch in range(3):
            value = (color[ch]-pixels[p+ch])*level
            if value <= 0:
                continue
            pixels[p+ch] = min(255, pixels[p+ch] + int(value))
            if level > .46 and 1 <= x < width-1:
                for d in (-width, -1, 1, width):
                    q = p+4*d+ch
                    pixels[q] = min(255, pixels[q]+int(value*(.18 if gold else .125)))


def streets(pixels, width, sky, rise, time, lamps, rng):
    scale = width / math.pi
    tint = [(181, 171, 148), (255, 172, 84), (209, 128, 58)][time]
    corridors = {}
    paths = []
    # Follow the same offsets as the street beds, leaving the low-rise
    # blocks between them. Raise the light sources to shopfront height.
    for i in range(-3, 4):
        paths.append([(d, SOUTH_OFFSET + i*SOUTH_STEP - south_shift(d))
                      for d in range(0, 9200, 5)])
    radial_count = len(paths)
    for i in [2, 3, 5, 7]:
        paths.append([(WEST_OFFSET + i*WEST_STEP - west_shift(z), z)
                      for z in range(-6800, 6800, 5)])
    for road, path in enumerate(paths):
        for step, (west, south) in enumerate(path):
            depth = math.hypot(west, south)
            if depth < 775:
                continue
            u = width/2 + math.atan2(south, west)*scale
            v = sky + (rise-5)*scale/depth
            near = min(1, 1840/depth)
            cover = .59 + .29*math.sin(step*.031+road) + .19*math.cos(step*.118)
            # A cross street can disappear behind a short row of houses.
            if road >= radial_count:
                cover *= min(1, .76+.43*math.sin(step*.089))
            if depth > 5300:
                cover *= max(0, (8400-depth)/3100)
            core = (.5 + .55*near) * (1 if road < radial_count else .75)
            for j in range(round(v)-3, round(v)+4):
                for i in range(max(0, round(u)-3), min(width, round(u)+4)):
                    r2 = ((i-u)**2+(j-v)**2)/core**2
                    value = near*cover*(.76*math.exp(-r2)+.24*math.exp(-r2*.17))
                    if value < .009:
                        continue
                    idx = j*width+i
                    if value > corridors.get(idx, 0):
                        corridors[idx] = value
            if step % 6 == 0 and cover > .42 and 0 < round(u) < width-1:
                hue = (255, 197, 111) if rng.random() < .77 else (178, 222, 248)
                strength = (.63 + .44*rng.random()) * min(1, near*2)
                lamps[round(v)*width+round(u)] = (hue, strength)
    for idx, level in corridors.items():
        i = idx*4
        for ch in range(3):
            pixels[i+ch] += int((tint[ch]-pixels[i+ch])*level*(.91 if time == 1 else .74))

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
