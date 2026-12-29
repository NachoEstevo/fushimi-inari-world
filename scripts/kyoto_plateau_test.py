"""Focused tests for the PLATEAU importer, with no network or cache required."""
from io import BytesIO
import unittest
import xml.etree.ElementTree as ET
import zipfile

from kyoto_plateau import DX, DY, ORIGIN, positions, records
from kyoto_plateau_archive import directory, extract


def polygon(y, courtyard=False):
    ring = ' '.join(f"{ORIGIN['lat'] + z / DY} {ORIGIN['lon'] + x / DX} {y}"
                    for x, z in ((0, 0), (4, 0), (4, 6), (0, 6), (0, 0)))
    interior = f'<interior><posList>{ring}</posList></interior>' if courtyard else ''
    return f'<Polygon><exterior><posList>{ring}</posList></exterior>{interior}</Polygon>'


def city(lod2=True, courtyard=False, floors=2, crs='6697'):
    roof = f'''<lod2Solid/>
        <GroundSurface>{polygon(43.12)}</GroundSurface>
        <RoofSurface>{polygon(51.68)}</RoofSurface>''' if lod2 else ''
    return f'''<CityModel xmlns="urn:test">
        <Envelope srsName="http://www.opengis.net/def/crs/EPSG/0/{crs}" srsDimension="3"/>
        <cityObjectMember><Building>
        <measuredHeight>-9999</measuredHeight>
        <storeysAboveGround>{floors}</storeysAboveGround><usage>411</usage>
        <lod0RoofEdge>{polygon(50, courtyard)}</lod0RoofEdge>
        <lod1Solid>{polygon(43.14)}{polygon(50.77)}</lod1Solid>
        {roof}</Building></cityObjectMember></CityModel>'''.encode()


class CityGMLTests(unittest.TestCase):
    def test_coordinates_and_heights_are_relative(self):
        record, = records(city())
        self.assertEqual(record['p'], [[0, 0], [4, 0], [4, -6], [0, -6]])
        self.assertEqual(record['n'], 2)
        self.assertEqual(record['u'], '411')
        self.assertEqual(record['h'], 7.63)
        self.assertEqual(record['roof'][0][0][0], [0, 8.56, 0])

    def test_lod1_fallback_and_unknown_storeys(self):
        for floors in (0, -9999, 18):
            record, = records(city(lod2=False, floors=floors))
            self.assertEqual(record['h'], 7.63)
            self.assertEqual(record['n'], 0)
            self.assertNotIn('roof', record)

    def test_skip_unsupported_courtyard(self):
        self.assertEqual(list(records(city(courtyard=True))), [])

    def test_reject_wrong_crs_and_malformed_coordinates(self):
        with self.assertRaisesRegex(ValueError, 'EPSG'):
            list(records(city(crs='4326')))
        for data in ('1 2', '1 2 nan'):
            with self.assertRaises(ValueError):
                positions(ET.fromstring(f'<posList>{data}</posList>'))


class RangeTests(unittest.TestCase):
    def test_validate_archive_before_offsets(self):
        with self.assertRaisesRegex(ValueError, 'catalogue'):
            directory(b'not the pinned directory')

    def test_validate_compressed_member(self):
        buf = BytesIO()
        name = 'udx/bldg/test.gml'
        data = city()
        with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as archive:
            archive.writestr(name, data)
            item = archive.getinfo(name)
        raw = buf.getvalue()
        info = (item.header_offset, item.compress_size, item.file_size, item.CRC)
        self.assertEqual(extract(name, raw, info), data)
        with self.assertRaisesRegex(ValueError, 'Wrong ZIP'):
            extract('elsewhere.gml', raw, info)
        with self.assertRaisesRegex(ValueError, 'Invalid PLATEAU'):
            extract(name, raw, (*info[:3], item.CRC ^ 1))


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
