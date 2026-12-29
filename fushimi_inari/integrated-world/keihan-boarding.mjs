import {guideGrid} from './keihan-platform-gallery.mjs';
import {postX} from './keihan-platform-canopy.mjs';

// Original platform paint. Direction marks are illustrative, with no
// implied departure times or promised door assignment. A pale segmented
// coping and small coloured waiting marks are visible in Keihan's photo.
// https://www.keihan.co.jp/location/traffic/02.html
const marks=[[1308,576,142,64],[1308,642,142,64]];
const coping=[1308,708,142,60];

export function paintBoardingMarks(c){
 c.save();
 c.translate(1308,0);
 const fill=(ink,x,y,w,h)=>{c.fillStyle=ink;c.fillRect(x,y,w,h);};
 let seed=328;
 const random=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296);
 for(const [i,paint]of ['#ca8227','#33867a'].entries()){
  c.save();c.translate(0,66*i);
  fill('#ded8b7',0,0,142,64);fill('#454d4f',3,3,136,58);
  fill(paint,5,5,132,40);
  c.strokeStyle='#fffbe3';c.lineWidth=3.5;
  c.beginPath();c.arc(46,25,13,0,Math.PI*2);c.stroke();
  c.beginPath();c.moveTo(96,11);c.lineTo(111,38);c.lineTo(81,38);c.closePath();c.stroke();
  c.textBaseline='middle';c.textAlign='center';c.fillStyle='#fffbe3';
  c.font='bold 12px sans-serif';c.fillText('乗 車 位 置',71,53);
  for(let n=0;n<211;n++)fill(n%3?'#49403928':'#eddba247',142*random(),64*random(),random()*2+.5,random()*2+.5);
  c.restore();
 }
 fill('#787568',0,132,142,60);
 fill('#e0dbcd',3,135,137,53);
 fill('#f1ead8',4,135,135,3);
 for(let n=0;n<2800;n++){
  const d=n%4?1:1.9;
  fill(n%2?'#a08c785c':'#f5f4d796',random()*142,133+random()*57,d,d);
 }
 for(let j=0;j<3;j++)fill('#786c5f60',4,179+3*j,135,1);
 c.restore();
}

// The tiles meet edge to edge even at a turn. Cut the final tile on the
// actual ramp axis so that the 30 cm wide strip continues at u=.72… .84.
export function boardingTileCorners({rampHead:h,rampFoot:f}){
 const axis=([x,z],[X,Z])=>{
  const length=Math.hypot(X-x,Z-z);
  return [(Z-z)/length,(x-X)/length];
 };
 const end=axis([h[0],h[2]],[f[0],f[2]]);
 const z=-153.66,start=-199.56;
 const points=[[postX(start)+1.19,start],[postX(z)+1.19,z],[-302.58,z],
  [-302.58,-150.59],[h[0]+.7*end[0],h[2]+.7*end[1]]];
 const normals=points.slice(1).map((b,i)=>axis(points[i],b));
 const sections=[];
 for(let i=0;i<normals.length;i++){
  const [x,Z]=points[i],[X,W]=points[i+1],[nx,nz]=normals[i];
  const [px,pz]=normals[i-1]??normals[i];
  const divisor=1+nx*px+nz*pz;
  const n=Math.ceil(Math.hypot(X-x,W-Z)/1.22);
  for(let j=0;j<n;j++){
   const t=j/n;
   sections.push([x+(X-x)*t,Z+(W-Z)*t,j?nx:(nx+px)/divisor,j?nz:(nz+pz)/divisor]);
  }
 }
 sections.push([...points.at(-1),...end]);
 const edge=([x,Z,nx,nz],d)=>[x+nx*d,Z+nz*d];
 return sections.slice(1).map((b,i)=>[edge(sections[i],.15),edge(b,.15),edge(sections[i],-.15),edge(b,-.15)]);
}

export function platformEdgePaint(panel,spec){
 const {track,train,platform2,platform1}=spec;
 // Longitudinal ridges lead to the staffed end, separated from the edge
 // warnings. The short return meets the existing ramp beyond lane two.
 for(const quad of boardingTileCorners(spec.gate)){
  panel(guideGrid,1,.30,0,.005,0,0,false,'floor',quad);
 }
 for(const [a,b,sign]of [[platform2.points[0],platform2.points[1],1],[platform1.points[1],platform1.points[2],-1]]){
  const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
  const begin=Math.max(a[1],-204.1),end=b[1]-.014;
  const count=Math.ceil((end-begin)/.88),step=(end-begin)/count;
  for(let i=0;i<count;i++){
   const z=begin+(i+.5)*step,x=a[0]+(z-a[1])*dx/dz;
   panel(coping,step*d/dz+.0003,.294,x+.148*sign*dz/d,.003,z-.148*sign*dx/d,yaw+sign*Math.PI/2,false,'floor');
  }
 }
 // Marks follow the train geometry rather than a nominal repeating pitch:
 // two adjoining cars have slightly wider spacing between their doors.
 for(const v of train.carCenters)for(const offset of train.doorOffsets){
  const [x,z]=track.local(train.bodyHalfWidth+train.doorGap+.969,v+offset);
  if(z< -204||z> -152.5)continue;
  panel(marks[offset===0?0:1],.731,.307,x,.007,z,track.yaw+Math.PI/2,false,'floor');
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
