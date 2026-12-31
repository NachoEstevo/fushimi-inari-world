import * as THREE from 'three';
import {railParts} from './keihan-rail-parts.mjs';
import {tiledRoof,elevation,plane} from './kyoto-toji-roofs.mjs';
import {pagodaUV,tojiFinish,bakePagoda} from './kyoto-toji-prints.mjs';
import {siteStages} from './kyoto-site-stages.mjs';

// The PLATEAU solid stops at a simplified pitched roof. Recover the
// recessed galleries, the separate tiled eaves and the bronze sōrin.
// Centre from way 371717416. Kyoto City lists 6 m bayside and 46 m top.
const x=600.14,z=-3497.27;
const cedar=0x564036,heart=0x372722,gold=0xae8452;
const floors=[
 [6.91,6.84,3.05,2.78],[12.78,6.42,2.78,2.45],[18.11,5.97,2.56,2.39],
 [23.34,5.6,2.38,2.24],[28.32,5.24,2.17,3.44]
];
// A compact copy of the five roof profiles and the finial for the
// depth-composited panorama. Reuse the detailed model's centre and heights.
export function distantPagoda(quad,ground){
 const base=ground(x,z);
 const umber=[.21,.135,.10],tile=[.205,.215,.24],bronze=[.243,.205,.15];
 function side(a,b,lo,hi,color){
  const corners=[[1,1],[1,-1],[-1,-1],[-1,1]];
  const pos=(k,y,r)=>[x+corners[k%4][0]*r,base+y,z+corners[k%4][1]*r];
  for(let i=0;i<4;i++)quad(pos(i,a,lo),pos(i+1,a,lo),pos(i+1,b,hi),pos(i,b,hi),color);
 }
 let y=0;
 for(const [eave,r,bay,rise]of floors){
  side(y,eave,bay,bay,umber);
  side(eave-.87,eave,r*.57,r,umber);
  side(eave,eave+rise,r,1.18,tile);y=eave+rise-.09;
 }
 side(y,46,.219,.12,bronze);
 for(let j=0;j<9;j++)side(33.87+.853*j,34.12+.853*j,1.06-.048*j,.98-.048*j,bronze);
}
export function replacesHokanji(x,z){
 return x===599.56&&z===-3497.02||x===603.57&&z===-3484.26;
}

function mast(p,h,full){
 const at=y=>[x,h+y,z],lid=0x675947,cap=0x7c725e;
 const ring=(a,b,r,tint)=>p.beam(at(a),at(b),r,tint,full?10:6,true);
 p.box(x,h+31.89,z,1.85,.44,1.85,0x424144);
 p.box(x,h+32.22,z,1.48,.26,1.48,0x67635e);
 ring(32.31,32.97,.76,lid);ring(32.88,33.27,.94,cap);
 ring(33.15,45.73,.14,lid);
 for(let i=0;i<9;i++){
  const y=33.87+.853*i,r=1.06-.048*i;
  ring(y,y+.192,r,lid);
  if(full)ring(y+.192,y+.24,r*.91,0x978b6b);
 }
 for(const [y,r]of [[41.09,.58],[43.84,.31],[44.48,.49],[44.93,.26],[45.23,.33],[45.58,.21]]){
  ring(y,y+.27,r,cap);
 }
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const y=41.24+i*.5,u=(.84-i*.094)*side;
  p.beam(at(y),[x+u,h+y+.29,z],.082,cap);
  p.beam([x+u,h+y+.29,z],at(y+.62),.083,cap);
 }
 ring(45.78,46,.124,gold);
}

function tower(p,y,full){
 p.box(x,y-.1,z,9.22,1.62,9.22,0x898078);
 p.box(x,y+.73,z,9.61,.29,9.61,0xbab1a3);
 for(let i=0;i<5;i++){
  const [eave,r,bay,rise]=floors[i],a=y+eave;
  const start=y+(i?floors[i-1][0]+floors[i-1][3]-.11:.85);
  const depth=bay+.92,height=a-start-.99;
  p.box(x,start+.08,z,depth*2,.19,depth*2,heart);
  p.box(x,a-1.02,z,2*depth,.38,2*depth,cedar);
  for(let j=0;j<4;j++){
   const at=elevation(x,z,j);
   for(let k=-1;k<=1;k++){
    const offset=k*bay*2/3;
    plane(p,at,offset,start+height/2,bay,2*bay/3+.025,height+.04,
     !k?'door':i?'bay':'lattice',i?0xb6a18d:0xc6b199,.74,.63);
   }
   if(i){
    plane(p,at,0,start+.529,depth,depth*2+.15,.77,'balcony',0x9a775f);
    p.beam(at(-depth-.26,start+.92,depth),at(depth+.26,start+.92,depth),.069,cedar);
   }
   plane(p,at,0,a-.781,depth,depth*2+.1,.78,'trim',0x976d53);
   plane(p,at,0,a-.512,depth+1.19,depth*2+2.53,.43,'trim',0x9c7b63);
   if(!full)continue;
   for(let k=0;k<4;k++){
    const u=bay*(2*k/3-1);
    p.beam(at(u,start,bay),at(u,a-1.08,bay),i?.116:.21,cedar,i?5:8);
    for(let layer=0;layer<3;layer++){
     const v=bay+layer*.72+.32,b=a-1.45+layer*.415;
     p.beam(at(u,b,v-.55),at(u,b+.17,v+.63),.151,heart,4,true);
     p.beam(at(u-.39,b+.192,v),at(u+.39,b+.192,v),.122,cedar,4,true);
    }
   }
   if(!i)for(let k=0;k<5;k++)p.box(...at(0,y+.08+k*.16,6.34-k*.34),2.6,.19,.41,0xb4a89b,j*Math.PI/2);
  }
  tiledRoof(p,x,a,z,r*2,r*2,rise,i===4?r-.74:r-bay-.42,full,{sweep:.84-i*.05,bell:true});
 }
 mast(p,y,full);
}

// A rendered plaster wall on a dry-stone footing follows the gradient of
// Yasaka-dōri. Leave an opening at the surveyed front path, east of the tower.
function precinct(p,ground){
 const street=u=>-3480.115+(u-600.15)*.174;
 function edge(start,end){
  const n=Math.ceil((end-start)/2.8),w=(end-start)/n;
  for(let i=0;i<n;i++){
   const u=start+(i+.5)*w,v=street(u)-2.56;
   const y=ground(u,v+.62),angle=-.1721;
   p.box(u,y+1.05,v,w*1.02,1.42,.4,0xdfc9a7,angle);
   p.box(u,y+1.858,v,w*1.022,.23,.75,0x474549,angle);
   p.box(u,y+2.014,v,w*1.024,.13,.25,0x686564,angle);
   p.panel(u-.044,y+.18,v+.244,w*1.018,.86,'stone',0x8d8479,angle);
   p.box(u-w*.48,y+1.07,v-w*.085,.084,1.54,.43,cedar,angle);
  }
 }
 edge(585,612.2);edge(615.58,620.44);
 const gz=-3484.71,gy=ground(613.9,gz);
 for(const u of [612.15,615.64])p.box(u,gy+1.348,gz,.245,3.21,.245,heart);
 p.box(613.9,gy+2.76,gz,4.68,.44,.85,cedar);
 tiledRoof(p,613.9,gy+3.05,gz,5.22,3.16,.96,1.49,true,{gable:true,sweep:.19});
 for(const u of [612.15,615.64])plane(p,elevation(u,gz,0),0,gy+1.79,.23,.37,.7,'lantern');
 for(const [a,b,w,d]of [[601.1,-3509,6.81,5.54],[608.24,-3509.27,6.43,5.39]]){
  const y=ground(a,b);
  p.box(a,y+1.491,b,w,3.19,d,heart);
  const at=elevation(a,b,0);
  for(let i=-1;i<=1;i++)plane(p,at,w*i/3,y+1.54,d/2+.01,w/3,2.7,i?'bay':'door');
  tiledRoof(p,a,y+3.24,b,w+2,d+1.96,2.13,d/2+.83,true,{gable:true,sweep:.31});
 }
}

export function drawHokanji(group,{ground},block){
 block(x,z,10.43,10.43);
 const root=new THREE.Group();group.add(root);
 const sections=[{x,z,w:7,d:7,r:258,lod:108,name:'Yasaka Pagoda'},
  {x,z,w:20,d:16,r:133,name:'Hōkan-ji'}];
 let finish,lamps=0;
 function build(part,full){
  if(!finish){finish=tojiFinish();finish.setLight(lamps);}
  const p=railParts(pagodaUV);
  if(part===sections[0])tower(p,ground(x,z),full);else precinct(p,ground);
  const mesh=p.flush(root,finish.material,'Higashiyama · '+part.name);
  bakePagoda(mesh.geometry,ground);
  mesh.castShadow=full;
  return mesh;
 }
 return siteStages(root,sections,build,v=>{lamps=v;finish?.setLight(v);},()=>finish?.dispose());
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
