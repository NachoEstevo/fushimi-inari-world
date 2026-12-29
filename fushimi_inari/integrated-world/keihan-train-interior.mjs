import * as THREE from 'three';
import {KEIHAN_SEATING as layout} from './keihan-seat-layout.mjs';
import {carriageFinish} from './keihan-train-finishes.mjs';

// Keep the computed support plane and clear vestibules shared with the return
// camera. Bevel the cushion and taper the back without an extra cap mesh.
export function carriageSeat(parts,mat,side,pitch,z){
 const {cushionWidth,cushionHeight,cushionX,cushionY,cushionGap,capWidth,capHeight,capX,capY,capGap}=layout;
 const bottom=cushionY-cushionHeight/2,top=capY+capHeight/2;
 const seat=new THREE.BoxGeometry(cushionWidth,top-bottom,pitch-cushionGap,1,2,1);
 const p=seat.attributes.position;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),sx=Math.sign(p.getX(i)),sz=Math.sign(p.getZ(i));
  if(y>0)p.setXYZ(i,side*capX+sx*capWidth/2,top,z+sz*(pitch-capGap)/2);
  else if(y<0)p.setXYZ(i,side*cushionX+sx*(cushionWidth-.072)/2,bottom,z+sz*(pitch-capGap)/2);
  else p.setXYZ(i,side*cushionX+p.getX(i),cushionY+.044,z+p.getZ(i));
 }
 seat.computeVertexNormals();carriageFinish(parts,mat,'cushion',seat);
 const back=new THREE.BoxGeometry(layout.backWidth,layout.backHeight,pitch-cushionGap,1,2,1);
 const q=back.attributes.position;
 for(let i=0;i<q.count;i++){
  if(q.getY(i)===0)q.setX(i,q.getX(i)-side*.017);
  if(q.getY(i)>0)q.setZ(i,q.getZ(i)*.94);
 }
 back.computeVertexNormals();back.rotateZ(-side*layout.backTilt).translate(side*layout.backX,layout.backY,z);
 carriageFinish(parts,mat,'back',back);
}

export function carriageBay(parts,p,side,{lo,hi,span,mid},center){
 const z=center+mid;
 // Slotted shelves, raised end dividers and polished uprights.
 for(const x of [.913,1.012,1.098,1.184,1.27]){
  parts.box(.031,.032,span-.175,x*side,2.239,z,p.metal);
 }
 parts.box(.018,.036,span-.3,side*.765,.403,z,p.metal);
 for(const end of [lo+.10,hi-.10]){
  const at=center+end;
  parts.box(.435,.061,.057,side*1.12,2.24,at,p.metal);
  const divider=new THREE.BoxGeometry(.56,1.118,.045),q=divider.attributes.position;
  for(let i=0;i<q.count;i++)if(q.getY(i)>0&&q.getX(i)*side<0)q.setY(i,q.getY(i)-.205);
  divider.computeVertexNormals();divider.translate(side*1.00,.848,at);
  carriageFinish(parts,p.seat,'partition',divider);
  parts.beam([side*.723,.339,at],[side*.723,1.203,at],.016,p.metal,.016,6);
  if(span<3)continue;
  const art=at<z?'water':'hills';
  const print=new THREE.PlaneGeometry(.668,.276).rotateY(-side*Math.PI/2);
  print.translate(side*1.351,2.602,at+Math.sign(z-at)*.45);
  carriageFinish(parts,p.seat,art,print);
 }
 const curve=new THREE.CatmullRomCurve3([[.754,.444],[.652,1.134],[.779,1.591],[.962,2.239]].map(([x,y])=>new THREE.Vector3(x*side,y,z)));
 parts.put(new THREE.TubeGeometry(curve,7,.019,6,false),p.metal);
}

export function carriageInterior(parts,p,train,center){
 const width=train.carWidth-.061,length=train.carLength-.105;
 for(let i=0;i<7;i++){
  const z=center+length*((i+.5)/7-.5);
  const floor=new THREE.PlaneGeometry(width,length/7).rotateX(-Math.PI/2).translate(0,.001,z);
  carriageFinish(parts,p.seat,'aisle',floor);
  const roof=new THREE.PlaneGeometry(width,length/7).rotateX(Math.PI/2).translate(0,2.901,z);
  carriageFinish(parts,p.seat,'ceiling',roof);
 }
 for(const side of [-1,1]){
  const end=center+side*(train.carLength/2-.072);
  const door=new THREE.PlaneGeometry(1.201,2.437).rotateY(side===1?Math.PI:0);
  carriageFinish(parts,p.seat,'gangway',door.translate(0,1.221,end));
  parts.box(1.259,.104,.087,0,2.48,end,p.metal);
  for(const x of [-.62,.62])parts.box(.063,2.46,.062,x,1.23,end,p.metal);
  const x=.649*side;
  parts.box(.035,.035,length-.5,x,2.51,center,p.metal);
  parts.box(.159,.048,length-.51,x,2.867,center,p.light);
  for(let i=0;i<5;i++){
   const z=center-8.3+i*4.15;
   parts.box(.035,.383,.043,x,2.688,z,p.metal);
   parts.box(.039,.047,.118,x,2.521,z,p.dark);
  }
  // Place the nearest grip outside the opening and above a standing head.
  for(let i=0;i<18;i++){
   const offset=i-8.5,v=offset*.986;
   if(train.doorOffsets.some(door=>Math.abs(door-v)<.7))continue;
   const z=center+v;
   parts.box(.028,.355,.014,x,2.333,z,p.dark);
   const ring=new THREE.TorusGeometry(.071,.012,3,10);
   ring.rotateY(side*.29).translate(x,2.098,z);
   carriageFinish(parts,p.seat,'grip',ring);
  }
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
