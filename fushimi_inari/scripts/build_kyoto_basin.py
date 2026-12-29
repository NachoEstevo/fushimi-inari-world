"""Bake the view west from Yotsutsuji. Requires cwebp only at authoring time.

Terrain derived from GSI elevation tiles / 国土地理院 標高タイルを加工して作成.
https://maps.gsi.go.jp/development/demtile.html
Rooftop silhouettes, lights and vegetation are atmosphere, not mapped parcels.
Run with a cache directory and optional --fetch to populate the GSI cache.
"""
import argparse
import math
from pathlib import Path
import random
import subprocess
import tempfile
import urllib.request

from kyoto_basin_city import paint_city

W, H, SKY = 2048, 320, 55
EYE = 167.0
RADIUS = 6378137
LAT = 34.96714 + math.degrees(225.207 / RADIUS)
LON = 135.77267 + math.degrees(802.202 / (math.cos(math.radians(34.96714)) * RADIUS))
ORIGIN_X = (LON + 180) / 360 * 2048 * 256
ORIGIN_Z = (1 - math.asinh(math.tan(math.radians(LAT))) / math.pi) * 1024 * 256
STEP = 2 * math.pi * RADIUS * math.cos(math.radians(LAT)) / (2048 * 256)
SIZE = W / math.pi
OUTPUT = Path(__file__).resolve().parents[1] / 'assets' / 'textures' / 'kyoto-basin-v1.webp'


def read_dem(cache, fetch):
    cache.mkdir(parents=True, exist_ok=True)
    tiles = {}
    for tx in range(1794, 1797):
        for ty in range(810, 814):
            tile = cache / f'11-{tx}-{ty}.txt'
            if fetch and not tile.exists():
                url = f'https://cyberjapandata.gsi.go.jp/xyz/dem/11/{tx}/{ty}.txt'
                with urllib.request.urlopen(url, timeout=25) as source:
                    tile.write_bytes(source.read())
            values = [float(n) if n != 'e' else None
                      for line in tile.read_text().splitlines() for n in line.split(',')]
            assert len(values) == 65536, tile
            tiles[tx, ty] = values
    return tiles


def ridges(tiles):
    # The rows of a cylindrical projection are linear in slope, not elevation
    # angle. Resolve a silhouette for each band directly from the DEM.
    result = []
    for x in range(W):
        angle = (x + .5) / SIZE - math.pi * .5
        dx, dz = -math.cos(angle) / STEP, math.sin(angle) / STEP
        layers = []
        for start, end in [(19800, 35500), (14600, 19800), (10100, 14600), (5100, 10100)]:
            peak = -1
            for d in range(start, end, 60):
                i, j = int(ORIGIN_X + d * dx), int(ORIGIN_Z + d * dz)
                tile = tiles.get((i // 256, j // 256))
                if not tile:
                    continue
                h = tile[j % 256 * 256 + i % 256]
                if h is not None:
                    peak = max(peak, (h - EYE) / d - d / (2 * RADIUS))
            layers.append(SKY - SIZE * peak)
        result.append(layers)
    return result


def mix(a, b, t):
    t = max(0, min(1, t))
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def bake(layers, time):
    gold, night = time == 1, time == 2
    far = [(167, 189, 207), (198, 137, 135), (42, 60, 87)][time]
    close = [(96, 124, 150), (114, 92, 123), (20, 32, 51)][time]
    veil = [(194, 205, 209), (235, 170, 139), (55, 59, 82)][time]
    forest = [(33, 62, 53), (50, 49, 61), (12, 22, 36)][time]
    pixels = bytearray(W * H * 4)
    rng = random.Random(26514)
    rand = rng.random

    def put(x, y, color, tint=0, alpha=255):
        if x < 0 or x >= W or y < 0 or y >= H:
            return
        i = (y * W + x) * 4
        for j in range(3):
            pixels[i + j] = min(255, max(0, int(color[j] + tint)))
        pixels[i + 3] = alpha

    # Aerial perspective down overlapping ridges. Extra warmth comes from
    # the west-south-west sun. Preserve the surveyed ridgeline elevations.
    for x, profile in enumerate(layers):
        glow = math.exp(-((x - 1346) / 300)**2) if gold else 0
        for band, row in enumerate(profile):
            if row > SKY + 20:
                continue
            hill = mix(far, close, band / 3)
            hill = mix(hill, veil, glow * .38)
            foot = SKY + 6 + 2.1 * math.sin(x*.024) + 1.4 * math.sin(x*.052)
            for y in range(round(row), SKY + 19):
                # Trace a raking shadow down each slope. The basin haze
                # gradually obscures it, even where the last ridge is low.
                u = max(0, x - round((y - row) * .76))
                gradient = layers[max(0, u-4)][band] - layers[u][band]
                facet = max(-1, min(1, gradient / 4))
                haze = min(1, max(0, (y - row) / max(3, foot - row)))
                tint = facet * (1 if night else 6) * (1-haze) + rand() * 2
                put(x, y, mix(hill, veil, haze**1.6 * (.49 if night else .72)), tint)

    paint_city(pixels, W, SKY, EYE, time)

    # Forest at the foot of Inariyama, in front of the distant basin only.
    # Overscanned treetops soften the near edge behind the terrain fog.
    for x in range(W):
        row = int(155 + 8*math.sin(x*.026) + 14*math.sin(x*.013) + 14*math.sin(x*.0034))
        for y in range(row, H):
            put(x, y, forest, (rand()-.5)*(6 if night else 22))
    for k in range(3500):
        x = rng.randrange(W)
        y = int(158 + k / 35 + 8*math.sin(x*.026) + 14*math.sin(x*.013) + 14*math.sin(x*.0034))
        radius = rng.randrange(3, 16)
        value = (rand() - .5) * (12 if night else 33)
        for u in range(-radius, radius+1):
            top = int(math.sqrt(radius**2-u*u) * (rand()*.28+.72))
            for v in range(-top, 3):
                light = value + (-v/radius*11 + (rand()-.5)*15) * (.3 if night else 1)
                put(x+u, y+v, forest, light)
    # Fade the north and south ends where the real foreground turns uphill.
    for i in range(4*W*H-1, 0, -4):
        x = i//4 % W
        if x < 104 or x >= W-104:
            pixels[i] = int(pixels[i]*min(x, W-1-x)/104)
    return pixels


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path)
    parser.add_argument('--fetch', action='store_true')
    options = parser.parse_args()
    topography = ridges(read_dem(options.cache, options.fetch))
    header = f'P7\nWIDTH {W}\nHEIGHT {3*H}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n'
    pam = options.cache / 'kyoto.pam'
    pam.write_bytes(header.encode() + b''.join(bake(topography,t) for t in range(3)))
    # Keep an interrupted encode from making the live texture empty.
    with tempfile.TemporaryDirectory(dir=OUTPUT.parent, prefix='.basin-') as folder:
        encoded = Path(folder) / OUTPUT.name
        subprocess.run(['cwebp', '-q', '88', '-m', '6', str(pam), '-o', str(encoded)], check=True)
        if not 0 < encoded.stat().st_size < 550000:
            raise ValueError('Basin plate outside the viewer transfer budget')
        encoded.replace(OUTPUT)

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
