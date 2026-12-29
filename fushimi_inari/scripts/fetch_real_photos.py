import urllib.request
import urllib.parse
import os

out_dir = r"d:\GithubProjects\3Dexploration\fushimi_inari\references\real_photos"
os.makedirs(out_dir, exist_ok=True)

headers = {"User-Agent": "TestBot/1.0"}

files = [
    ("01_romon_day.jpg", "20100714 Kyoto Fushimi Inari 1655.jpg"),
    ("02_honden.jpg", "Hushimi-inari-taisha honden.jpg"),
    ("03_senbon_torii_tunnel.jpg", "Fushimi-Inari-Shrine-Senbon-Torii-2016-Luka-Peternel.jpg"),
    ("04_senbon_torii_split.jpg", "Fushimi-Inari-Shrine-Senbon-Torii-2018-Luka-Peternel.jpg"),
    ("05_shrine_precinct.jpg", "Fushimi-Inari-taisha 4.jpg"),
    ("06_kitsune_key.jpg", "Inari-kitsune fox in front of an Inari shrine with a key in its mouth.jpg"),
    ("07_romon_torii.jpg", "2026-06-29 kyoto-fushimi-inari torii-romon night.jpg"),
    ("08_shrine_buildings.jpg", "20181110 Fushimi Inari shrine 9.jpg"),
]

for local_name, wiki_name in files:
    encoded = urllib.parse.quote(wiki_name)
    url = f"https://commons.wikimedia.org/wiki/Special:FilePath/{encoded}?width=1024"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            dest = os.path.join(out_dir, local_name)
            with open(dest, "wb") as f:
                f.write(resp.read())
            print("Downloaded:", local_name, os.path.getsize(dest), "bytes")
    except Exception as e:
        print("Error on", local_name, e)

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
