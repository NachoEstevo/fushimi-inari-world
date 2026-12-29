import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';
import {stoneCourt} from './valley-courts.mjs';

const frame=0x815939,timber=0xa8764c,trim=0xc69a6a,shade=0x523d30,plaster=0xe1d6be;

// The photographed shopfront is timber with sliding doors, pale cloth,
// an overhanging canopy and a separate reception counter.
// https://jinjafan.jp/2601658/spots/402/
function counter({box,face}){
 box(0,1.431,3.005,13.42,2.68,.135,plaster);
 for(let i=-3;i<=3;i++){
  const x=i*1.908,counter=i>0;
  const h=counter?1.55:1.176,half=counter?.607:.961;
  box(x,h,3.089,1.883,2*half,.064,i<0?0xbfb7a9:counter?0x6e6960:0xc4bfa9);
  box(x,h,3.145,.062,2*half+.11,.059,frame);
  for(const side of [-1,1]){
   const a=x+side*.029,b=x+side*.901;
   const pane=(a,h)=>[a,h,3.123];
   face([pane(a,h-.014),pane(b,h+.084),pane(b,h+.267),pane(a,h+.145)],counter?0x898676:0xd0c7b4);
   face([pane(a,h-.299),pane(b,h-.223),pane(b,h-.124),pane(a,h-.209)],counter?0x514f48:0x9b9487);
  }
  if(counter){
   box(x,.518,3.124,1.906,.83,.088,timber);
   box(x,.946,3.246,1.901,.095,.445,shade);
   box(x,.984,3.266,1.901,.032,.472,trim);
   for(const h of [1.502,1.932])box(x,h,3.136,1.795,.048,.061,frame);
   for(const s of [-1,1])box(x+.424*s,1.55,3.136,.041,1.253,.075,timber);
   for(let k=0;k<5;k++){
    const u=x-.634+k*.273;
    box(u,1.147,3.18,.179,.263,.024,k%2?plaster:0xdbc2a5);
    box(u,1.194,3.198,.127,.03,.02,k%2?0xb86947:shade);
   }
  }else{
   for(let j=-6;j<=6;j++)box(x,h+.144*j,3.157,1.81,.029,.047,frame);
  }
  box(x,2.31,3.127,1.906,.154,.175,timber);
  for(const s of [-1,1])box(x+s*.91,1.367,3.129,.099,2.606,.152,frame);
  // The shimenawa follows the covered frontage under the white valance.
  box(x,2.391,3.202,1.906,.04,.09,0xb19866);
  const p=(j,y)=>[x+.072*j,2.404-y,3.248+y*.153];
  for(let k=0;k<3;k++){
   const a=.092*k;
   face([p(k,a),p(k+1.201,a),p(k+.394,a+.137),p(k-.681,a+.121)],0xf5f3ec);
  }
  for(const s of [-1,1])for(let j=1;j<=2;j++)face([[x+s*.166*j,2.391,3.251],[x+s*.166*j+.013,2.391,3.251],
   [x+s*.168*j+.008,2.056,3.252],[x+s*.168*j,2.056,3.252]],0xd0a263);
 }
 // Two low covered tables in front of the sliding doors.
 for(const x of [-2.79,-1.23]){
  box(x,.484,3.541,1.39,.659,.582,0xccc5b1);
  box(x,.832,3.556,1.452,.064,.624,0xe0d9ca);
  for(const s of [-1,1]){
   box(x+s*.59,.02,3.737,.063,.387,.082,shade);
   box(x+s*.59,.02,3.357,.063,.387,.082,shade);
   const a=x+s*.694,b=x+s*.49;
   face([[a,.154,3.835],[b,.196,3.835],[a,.762,3.835]],0xb5afa0);
  }
 }
}

function officeRoof({box,face}){
 const ridge=4.682,eaves=2.863;
 for(const side of [-1,1]){
  box(6.663*side,1.461,0,.151,2.726,6.11,plaster);
  for(let i=-2;i<=2;i++)box(6.747*side,1.473,i*1.432,.139,2.743,.149,frame);
  const g=(u,h)=>[6.724*side,h,u];
  face([g(-3.03,2.741),g(3.03,2.741),g(0,4.483)],plaster);
  for(const sign of [-1,1]){
   const p=(x,t,y)=>[x,4.614-1.87*t+y,t*sign*3.587];
   face([p(6.827*side,0,0),p(6.827*side,1,0),p(6.827*side,1,-.145),p(6.827*side,0,-.145)],frame);
  }
  for(const x of [-6.61,-3.994,-1.761,3.994,6.61]){
   const z=side<0?-2.998:4.629;
   box(x,1.363,z,.162,2.616,.163,frame);
   box(x,-.029,z,.209,.611,.209,0x878277);
   box(x,2.49,z,.197,.155,.334,timber);
  }
  const sheet=(x,t,h)=>[x,ridge-(ridge-eaves)*(1.342*t-.342*t*t)+.185*(x/7.486)**6+h,side*3.579*t];
  for(let j=0;j<4;j++){
   const a=j/4,b=(j+1)/4;
   for(let i=0;i<6;i++){
    const l=(i-3)*2.496,r=l+2.496;
    face([sheet(l,a,0),sheet(l,b,0),sheet(r,b,0),sheet(r,a,0)],j%2?0x454544:0x4e514e);
    face([sheet(l,a,-.156),sheet(l,b,-.156),sheet(r,b,-.156),sheet(r,a,-.156)],shade);
    if(j===3)face([sheet(l,b,0),sheet(r,b,0),sheet(r,b,-.156),sheet(l,b,-.156)],frame);
   }
   for(const x of [-7.488,7.488])face([sheet(x,a,0),sheet(x,b,0),sheet(x,b,-.156),sheet(x,a,-.156)],shade);
  }
 }
 box(0,ridge+.074,0,15.11,.184,.331,0x535555);
 box(0,1.414,-3,13.39,2.624,.114,plaster);
 box(0,2.64,4.652,13.82,.159,.154,timber);
 box(0,2.703,4.071,14.32,.132,1.952,0x986845);
 for(let i=-17;i<=17;i++)box(i*.41,2.629,4.096,.081,.114,2.079,trim);
 box(0,2.725,5.036,14.488,.178,.112,shade);
 const a=(x,t)=>[x,3.037-.208*t,3.215+1.899*t];
 face([a(-7.215,0),a(-7.215,1),a(7.215,1),a(7.215,0)],0x4c514f);
}

export function officeFront(owner,materials,atlas,position,low,surfaces,world,colliders){
 const panels=precinctPanels(world),{box}=panels;
 box(0,(low+.136)/2,0,13.534,.136-low,6.215,0x736b61);
 box(0,.131,.09,13.656,.132,6.237,0xa0998a);
 counter(panels);officeRoof(panels);
 box(-3.3375,2.491,3.153,6.675,.154,.15,frame);
 box(5.8375,2.491,3.153,1.675,.154,.15,frame);
 let triangles=panels.finish(owner,materials,'Gozendani · office reception and eaves'),batches=1;
 if(atlas){
  const plaque=new THREE.PlaneGeometry(.211,1.51);
  const uv=plaque.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(982+40*uv.getX(i))/1024,1-(3+285*(1-uv.getY(i)))/320);
  const slab=new THREE.Mesh(plaque,atlas);
  slab.position.set(.915,1.411,3.266);owner.add(slab);batches++;triangles+=2;
 }
 if(surfaces.renderedFloor&&surfaces.height){
  const count=stoneCourt(owner,materials,surfaces,world,owner.position.y,[-6.87,6.87,3.015,5.896]);
  if(count){triangles+=count;batches++;}
  for(const x of [-6.61,-3.994,-1.761,3.994,6.61]){
   const [u,v]=world(x,4.629),y=owner.position.y;
   colliders.push({type:'cylinder',args:[u,v,.094,y-.2,y+2.664,'gozendani_post']});
  }
  const [x,z]=world(-2.01,3.537),y=owner.position.y;
  colliders.push({type:'box',args:[x,z,1.49,.302,owner.rotation.y,y,y+.863,'gozendani_tables']});
 }
 // Keep the pick on the counter beam, clear of the far end of the stairs.
 position.set(2.5,2.491,3.153);
 return {triangles,batches};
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
