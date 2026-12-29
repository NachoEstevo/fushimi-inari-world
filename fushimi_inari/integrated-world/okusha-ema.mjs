import * as THREE from 'three';
import {precinctPanels} from './precinct-timber-panels.mjs';

// Fox-shaped ema photographed at Okusha. The marks below are original,
// with no names or text copied from the visitors' personal inscriptions.
// https://fushimiinari-guide.com/wp-content/uploads/DSC_0467_20190503.jpg
// https://livingkyo.com/wp-content/uploads/2019/07/200_19.png
export function foxEma(face,x,y,z,side,scale,seed,hanger){
 const tilt=.113*Math.sin(seed*7.8),pitch=.09*Math.cos(seed*1.72);
 const point=(u,v,d=0)=>[x+side*(u-tilt*v)*scale,y+(v+tilt*u)*scale,z+side*(d-pitch*v)*scale];
 const ivory=seed%3?0xfff7e7:0xebe8da,ink=0x2c2423,ply=0xc99c64;
 const top=[point(-.11,.171),point(.11,.171)],jaw=[point(-.112,.086),point(.112,.086)],chin=[point(-.012,-.15),point(.012,-.15)];
 face([chin[0],chin[1],jaw[1],jaw[0]],ivory);
 face([jaw[0],jaw[1],top[1],top[0]],ivory);
 face([top[0],top[1],point(.11,.171,-.022),point(-.11,.171,-.022)],ply);
 face([point(-.085,.171,.002),point(.085,.171,.002),point(.043,.116,.002),point(-.043,.116,.002)],0xdeb579);
 for(const i of [0,1]){
  const s=i?1:-1;
  const back=point(s*.112,.086,-.022);
  face([top[i],jaw[i],back,point(s*.11,.171,-.022)],ply);
  face([jaw[i],chin[i],point(s*.012,-.15,-.022),back],ply);
  face([point(s*.099,.094,.004),point(s*.056,.094,.004),point(s*.094,.152,.004)],0xd03221);
  // The visitor adds a different pair of eyes below the printed brow.
  face([point(s*.014,.024,.004),point(s*.019,.018,.004),point(s*.085,.06,.004),point(s*.080,.067,.004)],ink);
  const v=.001+.006*Math.sin(seed*4.1);
  if(seed%5===0){
   const peak=point(s*.044,v+.007,.004),base=point(s*.044,v,.004);
   for(const eye of [.021,.067])face([base,peak,point(s*eye,v-.01,.004)],ink);
  }
  else{
   const r=seed%4===0?.016:.009;
   face([point(s*.044-r,v,.004),point(s*.044,v+.013,.004),point(s*.044+r,v,.004),point(s*.044,v-.016,.004)],ink);
  }
  if(seed%3!==2)face([point(s*.033,-.024,.004),point(s*.065,-.018,.004),point(s*.055,-.029,.004)],0xb9422d);
 }
 if(seed%6)face([point(-.012,-.045,.004),point(.012,-.045,.004),point(0,-.059,.004)],ink);
 if(seed%7===1)face([point(-.023,-.067,.004),point(.023,-.067,.004),point(0,-.083,.004)],ink);
 const loop=u=>point(u,.173,.006);
 face([point(-.005,.135,.008),point(.005,.135,.008),loop(.005),loop(-.005)],0x453652);
 face([loop(-.005),loop(.005),[x+side*.005,y+hanger,z-side*.04],[x-side*.005,y+hanger,z-side*.04]],0x453652);
}

// One coloured opaque batch per rack. Keep the interactive frame and its
// footprint. The original giant printed boards would duplicate the small ema.
export function buildEmaRack(detail,rack,index,materials){
 const {face,box,finish}=precinctPanels();
 for(const mesh of [...rack.children]){
  const p=mesh.geometry?.parameters;
  if(!p||mesh.userData.interactable||mesh.children.length)continue;
  if(mesh.geometry.type==='PlaneGeometry'&&p.width===2.9&&p.height===1.65&&Math.abs(mesh.position.z)===.13)mesh.removeFromParent();
  if(mesh.geometry.type==='BoxGeometry'&&p.width===3.6&&p.depth===.95&&p.height===.22&&mesh.position.y===1.15){
   const geo=new THREE.BoxGeometry(3.6,.094,.95,1,1,2),positions=geo.attributes.position;
   for(let i=0;i<positions.count;i++)positions.setY(i,positions.getY(i)+.12-.355*Math.abs(positions.getZ(i)));
   geo.computeVertexNormals();mesh.geometry=geo;
  }
 }
 let plaques=0;
 box(0,1.12,0,3.19,.161,.228,0x703620);
 for(const side of [-1,1]){
  const z=side*.145;
  for(const x of [-1.53,1.53])box(x,0,z,.10,2.09,.104,0xa33725);
  for(let row=0;row<4;row++){
   const y=.675-row*.425;
   box(0,y+.224,z,3,.056,.086,0x982a17);
   for(let col=0;col<10;col++){
    const seed=80*index+plaques+1,x=-1.319+col*.293+.026*Math.sin(seed*3.83);
    foxEma(face,x,y,z+side*.065,side,.90+.075*Math.cos(seed*2.31),seed,.224);
    plaques++;
   }
  }
 }
 const triangles=finish(detail,materials,'Okusha · hand-painted fox ema');
 return {plaques,stats:{batches:1,triangles,primitives:plaques+13}};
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
