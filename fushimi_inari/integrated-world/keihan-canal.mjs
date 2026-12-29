import * as THREE from 'three';
import {shadeCanalMasonry} from './keihan-canal-masonry.mjs';
import {applyMetricUVs} from './keihan-context-materials.mjs';

// OSM way 310960824, projected from /api/0.6/way/310960824/full at the
// geography origin. The two end cuts fall at the northern turn and
// beneath the far edge of Fukakusa bridge.
const west=[[-253.512031,-487.367863],[-248.841352,-458.101969],[-246.387422,-421.889738],
 [-244.070327,-386.534668],[-242.473904,-331.732083],[-240.275401,-293.560629],
 [-237.219390,-230.687381],[-228.772030,-104.796169],[-221.802502,-8.760844],
 [-218.007575,46.052873],[-214.823851,79.571172],[-212.132737,124.833677],
 [-209.815643,151.138473],[-208.584116,169.984862],[-207.972914,188.207863],
 [-207.361712,243.511386],[-207.361712,287.31]];
const east=[[-241.894272,-487.367863],[-237.949184,-465.938861],[-236.234169,-440.001419],
 [-234.400563,-414.063978],[-232.320651,-380.790582],[-229.994434,-335.895431],[-228.042237,-282.673583],
 [-223.389803,-205.729551],[-206.239655,9.517817],[-205.756166,42.312539],
 [-202.691033,79.381929],[-199.999920,121.460696],[-197.892641,158.218392],
 [-195.967810,191.202357],[-195.110303,279.534373],[-195.068105,287.31]];

function bankX(line,z){
 const i=z>=line.at(-1)[1]?line.length-1:Math.max(1,line.findIndex(p=>p[1]>=z-1e-5));
 const [x0,z0]=line[i-1],[x1,z1]=line[i];
 return x0+(x1-x0)*(z-z0)/(z1-z0);
}

export function canalBankX(side,z){
 return bankX(side<0?west:east,z);
}

export function inariCanal(features,waterY,core){
 const source='way/310960824';
 const bridges=[];
 for(const [id,x,z,u,v,width]of [
  ['way/223276673',-244.855,-337.688,-227.276,-339.981,2.16],
  ['way/1073484327',-212.479,148.255,-196.314,147.899,4.15],
  ['way/127324374',-193.797,286.124,-210.162,285.724,3.415]
 ]){
  const path=features.paths.find(p=>p.id===id),p=path?.points;
  if(path?.tags.bridge!=='yes'||p?.length!==2||!p.flat().every(Number.isFinite)
   ||Math.hypot(x-p[0][0],z-p[0][2],u-p[1][0],v-p[1][2])>.02){
   return {source,ring:core,waterY,masks:[core],bridges:[]};
  }
  bridges.push({id,a:p[0],b:p[1],width});
 }
 // A strip between the two banks is convex only up to the next turn of
 // either bank. Give clipping adjacent non-overlapping quadrilaterals.
 const ring=[...west].reverse().concat(east);
 const sections=[...new Set(ring.map(p=>p[1]))].sort((a,b)=>a-b);
 const at=z=>[[bankX(west,z),z],[bankX(east,z),z]];
 const masks=sections.slice(1).map((z,i)=>[...at(sections[i]),...at(z).reverse()]);
 return {source,ring,waterY,masks,bridges};
}

// The same horizontal water surface continues through each bridge. A few
// shared vertices near both walls and under the bridge encode contact shade.
export function canalSurface(canal,top){
 const level=()=>canal.waterY;
 if(!canal.bridges.length){top(canal.ring,level,'water');return;}
 const lines=[...new Set([...canal.ring.map(p=>p[1]),-99,-95,-84,-78,-73])].sort((a,b)=>a-b);
 const strip=z=>{
  const l=bankX(west,z),r=bankX(east,z);
  return [l,l+.92,r-.89,r].map(x=>[x,z]);
 };
 let row=strip(lines[0]);
 for(const z of lines.slice(1)){
  const next=strip(z);
  for(let i=0;i<3;i++)top([row[i],row[i+1],next[i+1],next[i]],level,'water');
  row=next;
 }
}

// The three outer spans have no path-surface owner. Only their surveyed
// crossing axes and visual abutments continue the view along the banks.
// No deck is registered here as walkable support.
export function outerBridges(canal,box){
 for(const {id,a,b,width}of canal.bridges){
  const north=id==='way/223276673',dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz);
  const yaw=Math.atan2(-dz,dx),y=(a[1]+b[1])/2+(id==='way/127324374'?.46:.06),grade=(b[1]-a[1])/w;
  const part=(u,v,l,h,d,cy,key='concrete')=>box(
   a[0]+(dx*u-dz*v)/w,cy+(u-w/2)*grade,a[2]+(dz*u+dx*v)/w,l,h,d,key,yaw,l>w/2?Math.atan(grade):0);
  part(w/2,0,w,.511,width,y-.256);
  part(w/2,0,w,.041,width-.288,y+.016,'street');
  part(w/2,0,w-.52,.166,width-.253,y-.579,'dark');
  const post=Math.max(a[1],b[1])-canal.waterY+.45;
  for(const x of [1.08,w-1.01])part(x,0,.652,post,width+.845,y-post/2);
  if(north){
   part(w*.568,0,.411,post,width-.095,y-post/2);
   part(w*.568,0,1.068,.578,width+.559,y-.766);
  }
  for(const side of [-1,1]){
   const v=(width/2-.121)*side;
   for(let j=0;j<=8;j++)part(w*j/8,v,north?.102:.217,1.014,.172,y+.502);
   for(const h of [.174,.568,.964])part(w/2,v,w,north&&h>.5?.062:.142,.135,y+h,north&&h>.50?'dark':'concrete');
  }
 }
}

// The sidewalk makes this deck asymmetric. The wet walls, water shadow
// and reflection must use the two authored outer edges, including grade.
export function deckSpan(bridge){
 const [,a]=bridge.relative(...bridge.polygon[0]);
 const [,b]=bridge.relative(...bridge.polygon[2]);
 return {...bridge,mid:(a+b)/2,halfWidth:Math.abs(b-a)/2};
}

// Pale decking, a darker mineral bank and a wet toe share one concrete draw.
// The projected UVs follow the rendered rim and use the existing texture.
export function finishCanalStone(mesh,start,canal,materials,bridge){
 const {geometry,material}=mesh,p=geometry.attributes.position;
 const maps=materials?.architecturalSurfaceLibrary?.getMaps?.('mineral');
 if(maps){
  Object.assign(material,maps);applyMetricUVs(geometry);
  material.color.set('#f1f0e5');material.bumpScale=.009;
 }
 const colors=[];
 for(let i=0;i<p.count;i++){
  if(i<start){colors.push(1,1,1);continue;}
  const z=p.getZ(i),high=p.getY(i)>canal.waterY;
  const value=high?.49+.10*Math.sin(z*.734):.106;
  colors.push(value*1.10,value*1.14,value*1.15);
 }
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));material.vertexColors=true;
 shadeCanalMasonry(geometry,start,canal.waterY,material,deckSpan(bridge));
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
