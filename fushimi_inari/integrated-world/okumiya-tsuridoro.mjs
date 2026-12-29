import * as THREE from 'three';
import {okumiyaLayout as layout,okumiyaRoofY} from './okumiya-layout.mjs';

// Shrine guide, IMG_6970_20210312. Six glazed facets, floral crown
// and scalloped apron. The lower fixture closer to the visitor is the
// separate suzu. The metal tracery is opaque, with the glass set behind.
export function okumiyaTsuridoro({part,sheet,beam,wood,gold,pale}){
  const z=2.397,y=2.822;
  for(const x of layout.frontBayCentres){
    beam([x,y+.19,z],[x,okumiyaRoofY(x,z)-.16,z],.014,.014,wood);
    part(new THREE.TorusGeometry(.038,.006,4,8).translate(x,y+.221,z),gold);
    part(new THREE.CylinderGeometry(.132,.132,.25,6).rotateY(Math.PI/6).translate(x,y,z),pale);
    for(const sign of [-1,1]){
      const h=sign*.117;
      part(new THREE.CylinderGeometry(.147,.147,.045,6).rotateY(Math.PI/6).translate(x,y+h,z),gold);
    }
    const cuts=[];
    const face=(a,b,c,d)=>{
      cuts.push(...a,...b,...c);
      if(d)cuts.push(...a,...c,...d);
    };
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3,co=Math.cos(angle),si=Math.sin(angle);
      const p=(u,v,r)=>[x+si*r+co*u,y+v,z+co*r-si*u];
      face(p(-.077,-.129,.13),p(-.058,-.129,.13),p(-.058,.129,.13),p(-.077,.129,.13));
      face(p(.058,-.129,.13),p(.077,-.129,.13),p(.077,.129,.13),p(.058,.129,.13));
      for(const sign of [-1,1])for(const t of [-1,0,1]){
        const a=-.066,b=.066,dy=t*.068;
        const v=sign*.064;
        face(p(a,dy-v-.004,.123),p(b,dy+v-.004,.123),p(b,dy+v+.004,.123),p(a,dy-v+.004,.123));
      }
      // Paired lobes on a shallow outward curve. Overlap the two brass
      // bands at their roots so the silhouettes stay closed from below.
      const base=p(0,.126,.126),tip=p(0,.234,.201),mid=p(0,.184,.182);
      for(const s of [-1,1]){
        const edge=p(s*.066,.191,.183),root=p(s*.047,.131,.141);
        const tab=p(s*.046,.211,.193);
        const cap=(a,b,c)=>s>0?face(a,b,c):face(a,c,b);
        cap(base,root,mid);cap(mid,root,edge);cap(mid,edge,tab);cap(mid,tab,tip);
        const heel=p(0,-.131,.13),bottom=p(0,-.188,.174);
        const hook=p(s*.082,-.224,.168),valley=p(s*.064,-.201,.176);
        const flange=p(s*.076,-.13,.13);
        cap(heel,bottom,valley);cap(heel,valley,flange);cap(flange,valley,hook);
      }
      // A small central foot below the shade.
      face(p(.072,-.14,.124),p(-.072,-.14,.124),p(-.056,-.181,.097),p(.056,-.181,.097));
      face(p(.056,-.181,.097),p(-.056,-.181,.097),p(0,-.194,0));
    }
    sheet(cuts,gold);
  }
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
