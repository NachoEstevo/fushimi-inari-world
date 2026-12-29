import * as THREE from 'three';
import {keihanDisplayPlane} from './keihan-train-detail.mjs';
import {carriageFinish} from './keihan-train-finishes.mjs';

// Appearance study of the green-and-ivory 13000. Keep the lead face in
// the train's existing batches and use the actual service display atlas.
// https://www.keihan.co.jp/traffic/railfan/vehicle/13000.html
export function keihanCab(parts,spec,p){
 const z=spec.train.carLength/2;
 const pos=(x,y,d)=>[x,y,z+d];
 const box=(x,y,d,w,h,l,mat)=>parts.box(w,h,l,x,y,z+d,mat);
 const face=(a,b,c,d,mat)=>parts.sheet([...a,...b,...c,...a,...c,...d],mat);
 const panel=(x,y,d,w,h,mat)=>parts.put(new THREE.PlaneGeometry(w,h).translate(x,y,z+d),mat);
 const tile=(x,y,d,w,h,key)=>carriageFinish(parts,p.seat,key,new THREE.PlaneGeometry(w,h).translate(x,y,z+d));
 function stroke(x1,y1,x2,y2,w,d,mat){
  const a=Math.atan2(y2-y1,x2-x1),u=Math.sin(a)*w*.5,v=Math.cos(a)*w*.5;
  face(pos(x1+u,y1-v,d),pos(x2+u,y2-v,d),pos(x2-u,y2+v,d),pos(x1-u,y1+v,d),mat);
 }
 // Fold both sides around the curved mask and recess the lower guard.
 const sections=[[-1.397,.0],[-1.292,.101],[-1.069,.159],[0,.199],[1.069,.159],[1.292,.101],[1.397,0]];
 for(let i=1;i<sections.length;i++){
  const [a,d]=sections[i-1],[b,e]=sections[i];
  const band=(lo,hi,m,k=0)=>face(pos(a,lo,d+k),pos(b,lo,e+k),pos(b,hi,e+k),pos(a,hi,d+k),m);
  band(-.136,1.054,p.cream);band(1.054,2.973,p.green);
  band(-.474,-.136,p.dark,-.067);
  const h=x=>2.973+.207*Math.sqrt(Math.max(0,1-(x/1.397)**2));
  face(pos(a,2.973,d),pos(b,2.973,e),pos(b,h(b),e-.027),pos(a,h(a),d-.027),p.green);
  face(pos(a,h(a),d-.027),pos(b,h(b),e-.027),pos(b,3.085,-.51),pos(a,3.085,-.51),p.metal);
  if(i!==3&&i!==4)band(-.807,-.413,p.metal,.015);
 }
 box(0,-.701,.133,2.21,.239,.146,p.metal);
 box(0,-.397,.049,2.32,.374,.188,p.dark);
 box(0,-.283,.142,.841,.27,.137,p.dark);
 box(0,-.423,.154,1.42,.07,.098,p.floor);
 box(0,-.353,.288,.162,.142,.347,p.metal);
 box(0,-.309,.483,.247,.204,.108,p.dark);
 box(0,-.309,.541,.16,.121,.016,p.floor);
 // Three panes, angled wipers and the front door, with a dark tapered
 // mask under the sill. The thin waist stripe continues down the cars.
 box(0,1.728,.185,2.552,1.385,.091,p.dark);
 box(0,2.724,.166,2.482,.576,.127,p.dark);
 box(0,1.342,.207,.731,2.519,.131,p.dark);
 tile(0,1.779,.276,.589,1.321,'cab');
 keihanDisplayPlane(parts,p.service,{x:0,y:.733,z:z+.277,width:.445,height:.195,identity:true});
 panel(0,.577,.278,.369,.019,p.metal);
 box(-.237,.98,.288,.099,.036,.042,p.metal);
 for(const s of [-1,1]){
  const x=s*.824;
  tile(x,1.766,.238,.804,1.192,'cab');
  stroke(x-s*.244,1.024,x+s*.138,1.601,.028,.259,p.dark);
  stroke(x-s*.162,1.226,x+s*.242,1.845,.024,.266,p.dark);
  stroke(x-s*.229,1.176,x+s*.239,1.176,.011,.252,p.metal);
  const rim=t=>[s*(.357+.887*t),.123+.325*t+.618*t*t];
  for(let j=1;j<=6;j++){
   const a=rim((j-1)/6),b=rim(j/6);
   const [l,r]=s<0?[b,a]:[a,b];
   face(pos(...l,.224),pos(...r,.224),pos(r[0],1.064,.224),pos(l[0],1.064,.224),p.dark);
   if(j<6){
    stroke(a[0],a[1]+.157,b[0],b[1]+.157,.096,.236,p.metal);
    stroke(a[0],a[1]+.147,b[0],b[1]+.147,.039,.241,p.cream);
   }
  }
  tile(s*1.302,1.022,.208,.182,.081,'grip');
  box(s*.628,-.368,.199,.065,.297,.089,p.metal);
  box(s*.831,2.654,.223,.788,.339,.035,p.floor);
  keihanDisplayPlane(parts,p.service,{x:s*.831,y:2.654,z:z+.245,width:.73,height:.273,crop:s<0?[0,.26]:[.267,1]});
  const lamp=(r,d,m)=>parts.put(new THREE.CircleGeometry(r,12).translate(s*.144,2.666,z+d),m);
  lamp(.122,.247,p.metal);lamp(.095,.251,p.light);
  const edge=s*1.273;
  stroke(edge,2.904,s*.006,3.031,.072,.236,p.dark);
 }
 // Keep the contact strips on the same wire centre as the moving train.
 // The raised collectors sit on the roof of the powered intermediate cars.
 const top=spec.railTop+5.55-spec.train.floor;
 for(const v of [-19.1,-76.4]){
  const tube=(a,b,r)=>parts.beam(a,b,r,p.dark,r,4);
  box(0,3.392,v,1.416,.121,1.64,p.dark);
  for(const x of [-.413,.413]){
   tube([x,3.4,v-.447],[x,3.944,v+.32],.036);
   tube([x,3.944,v+.32],[x,top-.064,v-.329],.032);
  }
  tube([-.778,top-.056,v-.329],[.778,top-.056,v-.329],.046);
  for(const x of [-.78,.78])tube([x,top-.06,v-.329],[x*1.29,top-.17,v-.329],.026);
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
