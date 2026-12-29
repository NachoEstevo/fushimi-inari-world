import * as THREE from 'three';
import {gardenArchitecture} from './office-garden-architecture.mjs';
import {officeGardenPonds} from './office-garden-banks.mjs';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {hillsideLeaves} from './forest-hillsides.mjs';
import {makeOmotesandoShoulderExclusion} from './omotesando-shoulders-layout.mjs';
import {toro} from './near-precinct-shrine-bank.mjs';

// GSI seamlessphoto at z18, 229938/103863 and 229939/103863, and the
// approach to Nosatsusho. Narrow the crowns at the public edge, keeping
// a few gaps through which the water and second storey can still be seen.
// https://fushimiinari-guide.com/nosatsusho/
const trees=[
 [99.35,-45.88,9.88,3.54],[106.826,-46.311,8.27,2.86],[110.78,-46.04,7.5,4.77],
 [96.392,-52.96,11.7,6.2],[98.15,-57.57,8.838,4.33],[95.95,-62.11,10.89,7.18],
 [108.279,-55.9,8.89,4.24],[111.3,-60.54,10.58,6.31],[108.836,-65.94,8.78,6],
 [111.169,-72.378,11.4,8.16],[114.69,-80.814,8.191,6.09],[108.19,-83.21,7.87,5.73],
 [87.12,-66.18,7.976,7.2],[90.08,-71.185,10.11],[95.88,-69.59,9.55,6.52],
 [98.185,-74.736,7.685,5.17],[92.119,-81.765,10.76,9.47],[96.81,-85.262,7.58,4.77],
 [84.641,-88.176,9.5,7.14],[76.679,-88.529,6.3,5.83],[86.54,-93.18,5.12,3.88]
];

// Curved runs of white granite, moss and red pines are documented by the
// Kyoto Greenery Association. The two private water polygons stay unchanged.
// https://www.kyoto-ga.jp/greenery/kyononiwa/2015/09/post_12.html
const shrubs=[
 [82.66,-69.55,1.62],[83.1,-71.01,2.376],[84.31,-72.463,1.62],[85.75,-71.86,2.17],
 [84.925,-75.49,2.989],[86.861,-76.724,2.85],[88.04,-77.87,2.27],[83.114,-78.573,1.2],
 [80.03,-81.266,1.704],[78.775,-83.654,2.23],[78.673,-85.488,1.593],
 [80.177,-86.528,3.13],[83.517,-90.113,2.51],[87.64,-87.068,3.31],[90.588,-90.54,3.02],
 [89.82,-92.337,1.91],[86.147,-97.29,1.16],[86.573,-101.18,1.796],
 [94.42,-53.47,1.68],[93.767,-55.836,1.66],[94.136,-57.181,2.12],[95.616,-58.916,2.91],
 [105.943,-46.571,1.18],[106.189,-47.35,.892],[108.111,-46.983,1.337],[109.835,-46.681,1.56],
 [112.17,-48.191,1.053],[114.176,-48.566,1.45],[105.937,-54.023,1.17],[106.38,-55.091,1.388],
 [106.121,-56.75,1.13],[107.179,-58.001,2.11],[108.073,-61.176,2.135],[107.257,-63.399,1.86],
 [106.242,-66.65,1.43],[106.873,-67.886,1.741],[108.73,-68.174,1.53],
 [99.27,-79.86,1.497],[98.91,-81.42,1.867],[97.84,-83.062,1.537]
];

// Buttress roots are built into the opaque trunk batch. Vary the exposed
// sides and follow the local slope, particularly on the stepped entrance.
function rootCollars(face,floor,plants){
 for(const {x,y,z,height} of plants){
  if(height<=3.7)continue;
  const root=[],rim=[];
  for(let k=0;k<8;k++){
   const angle=k*Math.PI/4+x,dx=Math.cos(angle),dz=Math.sin(angle);
   const r=k%2?.217:.437+.095*Math.sin(k+z),u=x+r*dx,v=z+r*dz;
   const h=floor(u,v);
   root.push([u,(Number.isFinite(h)?h:y)-.058,v]);
   rim.push([x+.136*dx,y+.253+.101*Math.cos(k+z),z+.136*dz]);
  }
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   face([root[i],root[j],rim[j],rim[i]],i%2?0x5b4936:0x42382a);
  }
 }
}

function granite(face,floor,near){
 let stones=0;
 for(const [cx,cz,scale]of [[82.9,-68.1,1.25],[82.9,-74.68,1],[85.88,-78.21,.93],
  [82.89,-83.51,1.34],[77.26,-86.29,1],[80.62,-90.31,.81],[86.46,-95.73,1.16],
  [94.12,-51.69,.81],[94.11,-60.98,.98],[107.05,-59.43,.7],[106.01,-69.97,.65]]){
  for(let i=0;i<4;i++){
   const a=i*2.39+cx*.8,size=scale*(i?.45:.94);
   const x=cx+(i?Math.sin(a)*scale:0),z=cz+(i?Math.cos(a)*scale:0);
   const y=floor(x,z);
   if(!Number.isFinite(y)||near(x,z,size*1.1))continue;
   const low=[],high=[],tip=[x-.15*size,y+size*(.91+.21*Math.sin(cx)),z-.07*size];
   const pale=i===0&&cx<90,rock=pale?0xe9e2cc:0x9b9a87;
   for(let j=0;j<6;j++){
    const t=j*Math.PI/3+a,dx=Math.sin(t)*size,dz=Math.cos(t)*size;
    low.push([x+dx,y-size*.39,z+dz*.68]);
    high.push([x+dx*(.64+.21*Math.sin(3*t)),y+size*(.45+.147*Math.cos(t+a)),z+dz*.51]);
   }
   for(let j=0;j<6;j++){
    const k=(j+1)%6;
    face([low[j],low[k],high[k],high[j]],rock,.84+.15*Math.cos(j+a));
    face([high[j],high[k],tip],pale||j===2?rock:0x818947);
   }
   stones++;
  }
 }
 return stones;
}

// Paired stone rails along the west of the paved rise. The turns and end
// are approximated from the photograph. Check each foot against all paths,
// buildings and mapped water, including the side spur to the offering gate.
function balustrade({face},floor,near,plants){
 const turns=[[100.025,-43.576],[101.563,-46.686],[101.71,-50.554],[101.47,-63.179],[101.28,-72.874]];
 const feet=[];
 for(let j=1;j<turns.length;j++){
  const [x,z]=turns[j-1],dx=turns[j][0]-x,dz=turns[j][1]-z;
  const n=Math.ceil(Math.hypot(dx,dz)/.816);
  for(let i=j===1?0:1;i<=n;i++){
   const u=x+dx*i/n,v=z+dz*i/n,y=floor(u,v);
   if(!Number.isFinite(y)||near(u,v,.205))return 0;
   feet.push([u,y,v]);
  }
 }
 const stone=0xa8a79c;
 for(const [i,[x,y,z]]of feet.entries()){
  const large=i===0||i===feet.length-1||i%6===0,r=large?.123:.085;
  const ring=[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]];
  const point=(j,h)=>[ring[j][0],y+h,ring[j][1]];
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   face([point(j,-.192),point(k,-.192),point(k,.959),point(j,.959)],stone);
   face([point(j,.959),point(k,.959),[x,y+(large?1.096:1.045),z]],0xc3c3ba);
  }
  if(i%3===0)plants.push([x-1.223-.31*Math.sin(i),z,1.64+.383*Math.sin(i*2.1)]);
  if(!i)continue;
  const [u,h,v]=feet[i-1];
  for(const high of [.401,.777]){
   const p=(side,t,s)=>[s?x+side*.054:u+side*.054,(s?y:h)+high+t*.056,s?z:v];
   for(const s of [-1,1]){
    face([p(s,-1,0),p(s,-1,1),p(s,1,1),p(s,1,0)],0xa8a493);
    face([p(-1,s,0),p(1,s,0),p(1,s,1),p(-1,s,1)],s===1?0xd5d0bc:0x898778);
   }
  }
 }
 return feet.length;
}

const name='Office garden · east galleries and landscaped banks';
export function buildOfficeGarden(root,features,surfaces,materials,context){
 const prior=root.getObjectByName(name);
 if(prior)return prior.userData;
 const floor=surfaces.renderedFloor;
 const office=features.buildings?.find(b=>b.id===context?.sourceFeature);
 if(!floor||office?.id!=='way/305214358'||!context?.datum||office.points.length!==44||
    context.gardenFacades?.length!==2||!Number.isFinite(floor(99.35,-45.88))||
    !officeGardenPonds.every(id=>features.water?.some(b=>b.id===id)&&context.gardenFacades.some(f=>f.pond===id)))
  return {builtIds:[],reason:'unregistered garden'};
 const near=makeOmotesandoShoulderExclusion(features,[55,127,-142,-31]);
 const group=new THREE.Group(),panels=precinctPanels(),plants=[...trees,...shrubs];
 const wings=gardenArchitecture(panels.face,features,floor,context);
 const posts=balustrade(panels,floor,near,plants),stones=granite(panels.face,floor,near);
 let lanterns=0;
 for(const [x,z]of [[99.449,-43.379],[83.233,-76.92],[81.736,-95.47]]){
  const y=floor(x,z);
  if(!Number.isFinite(y)||near(x,z,.41))continue;
  toro(panels,x,z,y);lanterns++;
 }
 const grove=hillsideLeaves(group,panels.face,floor,near,plants,'Office garden · maple and pine crowns');
 rootCollars(panels.face,floor,grove.plants);
 const structure=panels.finish(group,materials,'Office garden · permanent planting, rails and eaves');
 group.name=name;
 group.userData={builtIds:wings.map(w=>w.id),wings,posts,stones,lanterns,plants:grove.plants.length,
  structure,foliage:grove.triangles,triangles:structure+grove.triangles,batches:group.children.length,
  source:'Maniwa 2010 office exterior, Kyoto Greenery Association, GSI seamlessphoto, PLATEAU Kyoto 2025',
  limits:'Photo-informed proportions and planting. No new walks, entrances, signs, reflective passes or changes to water.'};
 root.add(group);
 return group.userData;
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
