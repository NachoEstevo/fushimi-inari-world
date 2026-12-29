// Crown centres inferred from GSI aerial photographs, not surveyed trunks.
// The 2008, 2013, 2020 and 2022 orthophotos show overlapping crowns behind
// the Denbō-ike courts. The 2020 approach photo also shows low lateral boughs.
// https://maps.gsi.go.jp/#18/34.96734/135.77634/&ls=seamlessphoto&disp=1
// https://hayabusa8823.hatenablog.com/entry/2020/12/31/160039
// Prioritize the trunks behind the two altars rather than the office
// farther east. This keeps the filtered light low in both approach views.
const crowns=[[322,-32,.39],[326,-26,.43],[338,-25,.4]];

export function locateDenboikeGrove(buckets,features,pathDistance){
  const found=[];
  if(!features.buildings.some(b=>b.id==='way/626342297'))return found;
  for(const [x,z,height] of crowns){
    let nearest=null,best=5.8;
    for(let cx=Math.floor((x-best)/80);cx<=Math.floor((x+5.8)/80);cx++){
      const trees=buckets.get(cx+',-1');
      if(!trees)continue;
      for(const tree of trees){
        if(!tree.broad||tree.denboike||Math.abs(tree.z-z)>best)continue;
        const d=Math.hypot(tree.x-x,tree.z-z);
        if(d>=best||(pathDistance(tree.x,tree.z)?.distance??0)<3.6)continue;
        nearest=tree;best=d;
      }
    }
    if(nearest){
      nearest.denboike={height,x,z};
      found.push([nearest.x,nearest.z]);
    }
  }
  return found;
}

/* SPDX-License-Identifier: CPAL-1.0
The contents of this file are subject to the Common Public Attribution License Version 1.0 (the
"License"); you may not use this file except in compliance with the License. You may obtain a copy
of the License at https://github.com/NachoEstevo/fushimi-inari-world/blob/main/LICENSE. The License
is based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been added to cover
use of software over a computer network and provide for limited attribution for the Original
Developer. In addition, Exhibit A has been modified to be consistent with Exhibit B.
Software distributed under the License is distributed on an "AS IS" basis, WITHOUT WARRANTY OF ANY
KIND, either express or implied. See the License for the specific language governing rights and
limitations under the License.
The Original Code is the Fushimi Inari software. The Initial Developer of the Original Code is
Ignacio Estevo. All portions of the code written by Ignacio Estevo are Copyright (c) 2026 Ignacio
Estevo. All Rights Reserved.
*/
