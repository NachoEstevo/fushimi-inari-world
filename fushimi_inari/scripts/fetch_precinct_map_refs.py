import urllib.request
import urllib.parse
import json
import os

out_dir = r"d:\GithubProjects\3Dexploration\fushimi_inari\references\real_photos_precinct_map"
os.makedirs(out_dir, exist_ok=True)

queries = [
    ("09_jr_inari_station_front", "Inari Station JR"),
    ("10_omotesando_avenue", "Fushimi Inari-taisha Torii approach"),
    ("11_honden_full", "Fushimi Inari-taisha Honden"),
    ("12_gonden_side", "Fushimi Inari-taisha Gonden"),
]

for slug, q in queries:
    api = (
        "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch="
        + urllib.parse.quote(q)
        + "&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url&iiurlwidth=1280&format=json"
    )
    req = urllib.request.Request(api, headers={"User-Agent": "FushimiInariResearch/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=12) as r:
            d = json.loads(r.read().decode("utf-8"))
        pages = d.get("query", {}).get("pages", {})
        for pid, p in pages.items():
            ii = p.get("imageinfo", [{}])[0]
            img_url = ii.get("thumburl") or ii.get("url")
            if img_url and any(ext in img_url.lower() for ext in [".jpg", ".jpeg", ".png"]):
                dest = os.path.join(out_dir, slug + ".jpg")
                req_img = urllib.request.Request(img_url, headers={"User-Agent": "FushimiInariResearch/1.0"})
                with urllib.request.urlopen(req_img, timeout=12) as ir:
                    open(dest, "wb").write(ir.read())
                print("Downloaded:", slug, "<-", p.get("title"), os.path.getsize(dest))
                break
    except Exception as e:
        print("Err", slug, e)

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
