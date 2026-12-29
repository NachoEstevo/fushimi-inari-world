"""Read just the building meshes we use from Kyoto's 2.7 GB CityGML ZIP."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
import struct
import subprocess
import zlib

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / '.tmp' / 'kyoto-plateau'
PROJECT = 'https://www.geospatial.jp/ckan/dataset/plateau-26100-kyoto-shi-2025'
ARCHIVE = ('https://assets.cms.plateau.reearth.io/assets/c8/4c6540-2bcf-4773-b21d-74ad2d9f1ba1/'
           '26100_kyoto-shi_city_2025_citygml_1_op.zip')
# Pinned ZIP64 directory from the 2025 v5 release. Reject changed catalogues
# before using their offsets or sizes. A release update requires re-validation.
INDEX_START = 2691231977
INDEX_SIZE = 9481437
INDEX_SHA256 = 'd16fb80aa97172d892351cecb0721715f695240b0688fe68fc0f75d2b59e5497'
TILES = tuple(52353600 + n for n in (51, 52, 53, 61, 62, 63, 71, 72, 73, 81, 82))


def fetch(offset, length):
    result = subprocess.run([
        'curl', '-fsSL', '--max-time', '60', '--retry', '2', '--max-filesize', str(length),
        '--range', f'{offset}-{offset + length - 1}', f'{ARCHIVE}?offset={offset}',
    ], check=True, stdout=subprocess.PIPE)
    if len(result.stdout) != length:
        raise ValueError(f'Incomplete PLATEAU range at {offset}')
    return result.stdout


def directory(data):
    if sha256(data).hexdigest() != INDEX_SHA256:
        raise ValueError('Unexpected PLATEAU catalogue. Check the archive version.')
    records = {}
    i = 0
    while i < len(data):
        rec = struct.unpack_from('<4s6H3I5H2I', data, i)
        name_length, extra, comment = rec[10:13]
        name = data[i+46:i+46+name_length].decode()
        if rec[0] != b'PK\x01\x02':
            raise ValueError(f'Invalid ZIP entry at {i}')
        if name.startswith('udx/bldg/') and name.endswith('_bldg_6697_op.gml'):
            if rec[4] != 8:
                raise ValueError(f'Unsupported compression for {name}')
            records[name] = (rec[-1], rec[8], rec[9], rec[7])
        i += 46 + name_length + extra + comment
    return records


def extract(name, raw, record):
    offset, compressed, size, crc = record
    header = struct.unpack_from('<4s5H3I2H', raw)
    start = 30 + header[-2] + header[-1]
    if header[0] != b'PK\x03\x04' or raw[30:30+header[-2]] != name.encode():
        raise ValueError(f'Wrong ZIP member at offset {offset}')
    xml = zlib.decompress(raw[start:start+compressed], -15)
    if len(xml) != size or zlib.crc32(xml) != crc:
        raise ValueError(f'Invalid PLATEAU member {name}')
    return xml


def tiles(cache=CACHE, offline=False, members=TILES):
    """Read verified ranges in stable order. Keep compressed responses off Git."""
    cache.mkdir(parents=True, exist_ok=True)
    index = cache / 'central-directory.bin'
    if not index.exists() and not offline:
        data = fetch(INDEX_START, INDEX_SIZE)
        records = directory(data)
        index.write_bytes(data)
    else:
        records = directory(index.read_bytes())

    def load(tile):
        name = f'udx/bldg/{tile}_bldg_6697_op.gml'
        file = cache / f'{tile}.bin'
        record = records[name]
        if not file.exists() and not offline:
            raw = fetch(record[0], record[1] + 532)
            extract(name, raw, record)
            file.write_bytes(raw)
        return tile, name, record, file

    # Only compressed files are queued; parse one decompressed mesh at a time.
    with ThreadPoolExecutor(max_workers=3) as pool:
        for tile, name, record, file in pool.map(load, members):
            yield tile, extract(name, file.read_bytes(), record)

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
