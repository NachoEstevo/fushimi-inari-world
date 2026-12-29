import * as THREE from 'three';
import {shrinePanels,shrineFinish} from './azumamaro-finishes.mjs';
import {azumamaroHall} from './azumamaro-haiden.mjs';
import {ochayaRoof} from './ochaya-roof.mjs';

export const azumamaroHouseIds=['way/305214616','way/305214824'];
const timber='#573d2e',light='#bb8960',cream='#e3d9c7';

// The glazed corner turns towards the torii. The tall tablet and shelves
// face the approach, while the masonry return faces the service lane.
function office(d){
 for(let i=0;i<3;i++){
  const left=1.29*i+.122,c=left+.61;
  d.block(c,1.54,.022,1.242,1.411,.05,'#c5bdb1','window','post');
  for(const k of [-1,1])d.panel(c+k*.296,1.37,.052,.553,.197,'amulets',i===1?'#ded1be':'#b8b3ac');
  d.block(c,1.966,.1,1.258,.076,.137,light,'timber','rail');
  for(let k=0;k<3;k++)d.block(left+.411*k,1.427,.125,.043,1.106,.108,light,'timber','post');
  d.block(c,2.009,.103,1.291,.024,.14,timber);
  d.block(c,2.315,.085,1.302,.102,.114,timber);
  d.block(left,1.573,.155,.092,1.537,.14,timber,'timber','post');
  d.block(left,.491,.15,.082,.71,.136,timber,'timber','post');
  d.block(left,.735,.18,.096,.235,.259,timber);
 }
 d.block(2.041,.837,.154,4.239,.064,.488,'#583f36','timber');
 d.block(2.038,.889,.115,4.133,.039,.122,light);
 d.block(.138,1.626,.21,.27,1.513,.215,timber);
 d.panel(.138,1.626,.322,.246,1.455,'office');
 for(let j=0;j<2;j++){
  const x=.485+j*.127;
  d.block(x,1.034,.277,.123,.29,.137,j?'#d9883f':'#c5915b','timber');
  d.block(x,1.187,.277,.128,.02,.144,'#81482d');
  d.panel(x,1.032,.349,.071,.219,'office','#f6cfb2');
 }
 for(const x of [1.066,2.82]){
  d.panel(x,1.05,.29,.18,.279,'paper',x>2?'#acd0d9':'#f1e8d1',.061);
  d.panel(x,1.061,.29,.163,.089,'amulets','#fff2dc',.019);
  d.block(x,.926,.326,.23,.032,.119,timber);
 }
 d.block(3.941,1.365,.088,.124,2.702,.176,timber);
 for(let j=0;j<3;j++){
  const x=4.722+j*1.341;
  d.block(x,1.202,.019,1.279,2.165,.065,'#ddd5bf',j===1?'shoji':'blind');
  d.block(x,1.235,.084,.046,2.193,.067,timber,'timber','post');
  d.block(x-.65,1.27,.064,.103,2.527,.166,timber,'timber','post');
  d.block(x,.28,.077,1.244,.296,.103,'#654434','timber');
 }
 for(const u of [.62,2.12]){
  d.panel(u,.356,.029,.445,.238,'blind');
  d.block(u,.485,.041,.507,.037,.093,'#724632');
 }
 d.block(4.909,.798,.169,1.512,.051,.335,timber);
 for(const u of [4.391,5.425])d.block(u,.449,.229,.038,.74,.041,'#3f3731');
}

function enclosure(root,feature,floor,colliders,low){
 const [a,b]=feature.points.slice(1,3);
 const width=Math.hypot(a[0]-b[0],a[2]-b[2]),nx=(b[2]-a[2])/width,nz=(a[0]-b[0])/width;
 const d=shrinePanels([b[0],b[2]],[nx,nz],floor);
 const ring=feature.points.map(([x,,z])=>[(x-b[0])*nz-(z-b[2])*nx,(x-b[0])*nx+(z-b[2])*nz]);
 for(let i=1;i<ring.length;i++){
  const [x,z]=ring[i-1],[u,t]=ring[i];
  const wall=(y,h,tint,print)=>d.quad([x,y,z],[u,y,t],[u,h,t],[x,h,z],tint,print,.61,1);
  wall(low-floor,.15,'#aba597','ashlar');
  wall(.15,.85,timber,'timber');
  wall(.85,2.34,i===2?'#4f3329':cream);
  wall(2.34,2.55,timber,'timber');wall(2.55,2.748,cream);
 }
 office(d);
 const depth=-ring[3][1];
 for(let i=0;i<4;i++){
  const z=-depth*i/4;
  d.quad([-.063,.87,z],[-.063,.87,z-depth/4],[-.063,2.28,z-depth/4],[-.063,2.28,z],
   i===3?'#c9b69a':'#d3c7b0',i===3?'blind':'window');
  if(i<3)d.quad([-.067,1.278,z],[-.067,1.278,z-depth/4],[-.067,1.475,z-depth/4],[-.067,1.475,z],'#b8b3ac','amulets');
  for(let k=0;k<3;k++)d.block(-.075,1.571,z-depth*k/12,.118,1.433,.05,k?light:timber,'timber','post');
  d.block(-.106,.85,z-depth/8,.358,.079,depth/4+.02,timber);
  d.block(-.089,1.984,z-depth/8,.122,.059,depth/4+.018,light);
 }
 // The opposite side is seen looking back from the tea garden.
 for(let i=0;i<5;i++){
  const u=i*width/4,z=-depth-.052;
  d.block(u,1.456,z,.124,2.61,.174,timber,'timber','post');
  if(i===4)continue;
  const c=u+width/8;
  d.panel(c,.624,z-.02,width/4-.078,.882,'timber','#925e39');
  d.block(c,1.072,z-.135,width/4,.106,.12,timber);
  if(i%3!==1)d.panel(c,1.852,z-.055,width/4-.53,.551,'blind','#bfac98');
  for(let j=1;j<=6;j++)d.block(u+j*width/28,.603,z-.068,.037,.888,.055,timber,'timber','post');
 }
 for(const end of [-.117,width+.115])for(const y of [2.336,.174])d.block(end,y,-depth/2,.12,.126,depth+.2,timber);
 const face=(p,tint,light=1)=>p.length===3?d.triangle(...p,tint):d.quad(...p,tint,tint===0x747c80?'copper':'timber',light*.88,light);
 ochayaRoof(face,0,[width/2,-depth/2,width+.92,depth+1.1,0,2.92,1.052,'gable']);
 const mesh=new THREE.Mesh(d.finish(),shrineFinish(root));
 mesh.name='Azumamaro mapped glazed timber enclosure';mesh.userData.sourceFeature=feature.id;
 mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
 colliders.push({type:'box',args:[(a[0]+b[0]-nx*depth)/2,(a[2]+b[2]-nz*depth)/2,
  width*.5,depth*.5+.15,Math.atan2(nx,nz),low,floor+4.15,'azumamaro_305214616']});
 return mesh;
}

// Both owners retain their original OSM rings. Sample the public facade
// instead of lifting the entire building to a downhill or uphill corner.
export function buildAzumamaroHouses(root,features,ground,materials,colliders){
 const groups=[];
 for(const [i,id]of azumamaroHouseIds.entries()){
  const feature=features.buildings.find(b=>b.id===id);
  if(feature?.points?.length!==(i?11:5))continue;
  const [a,b]=feature.points.slice(i?4:1);
  const base=ground((a[0]+b[0])/2,(a[2]+b[2])/2);
  const low=Math.min(...feature.points.map(([x,,z])=>ground(x,z)))-.18;
  if(!Number.isFinite(base+low))continue;
  groups.push((i?azumamaroHall:enclosure)(root,feature,base+.026,colliders,low));
 }
 return groups;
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
