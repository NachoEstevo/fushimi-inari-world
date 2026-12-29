import {contactSurface} from './street-finish.mjs';
import {Uint8BufferAttribute} from 'three';

// Inari-shinmichi at 03:30–03:45 in the March 2026 walk, looking east.
// Both paths are on the grade of the road. The warm aggregates along the
// rails follow the mapped edges and the south pavement is much wider.
// https://www.youtube.com/watch?v=pzqrZKD0eR8&t=210s
export const northStrip=-2.01;

export function bridgeFurniture({length,local,height},box,beam,yaw,grade,tri){
 const count=Math.ceil(length/2.35);
 const band=(u0,u1,v0,v1,h,finish)=>{
  const at=(u,v)=>{
   const [x,z]=local(u,v);
   return [x,height(x,z)+h,z];
  };
  const a=at(u0,v0),b=at(u0,v1),c=at(u1,v1),d=at(u1,v0);
  tri(a,b,c,finish);tri(c,d,a,finish);
 };
 for(const v of [-3,6.25]){
  const inside=-Math.sign(v);
  const [x,z]=local(length/2,v+inside*.036);
  box(x,height(x,z)+.041,z,length,.081,.24,'concrete',yaw,grade);
  for(let i=1;i<count;i++){
   const [x,z]=local(length*i/count,v),y=height(x,z);
   box(x,y+.096,z,.26,.038,.22,'vermilion',yaw,grade);
   const u=length*i/count;
   band(u-.009,u+.009,v<0?v+.409:3.437,v<0?northStrip:v-.409,.005,'metal');
  }
  for(const u of [0,length]){
   const [x,z]=local(u,v),y=height(x,z);
   box(x,y+.144,z,.312,.128,.312,'dark',yaw,grade);
   box(x,y+1.087,z,.301,.041,.301,'vermilion',yaw,grade);
  }
  // Recessed gutters and slotted drains are visual details only. End
  // them before the oblique junctions where the street takes ownership.
  const edge=v+inside*.405,start=length/count,end=length-start;
  const lo=Math.min(edge,v+inside*.15),hi=Math.max(edge,v+inside*.15);
  band(start,end,lo,hi,.004,'concrete');
  band(start,end,edge-.014,edge+.014,.006,'metal');
  for(const u of [start+.54,end-.56]){
   band(u-.232,u+.232,lo+.019,hi-.019,.008,'metal');
   for(let i=-2;i<=2;i++){
    const t=u+.081*i;
    band(t-.021,t+.021,lo+.046,hi-.046,.011,'dark');
   }
  }
 }
 band(length/count,length-length/count,3.421,3.441,.005,'metal');
 for(let u=2;u<length;u+=3.4){
  const [x,z]=local(u,3.2),y=height(x,z);
  beam([x,y+.002,z],[x,y+.024,z],.126,'dark',8);
  beam([x,y+.025,z],[x,y+.072,z],.079,'metal',6,true);
  beam([x,y+.41,z],[x,y+.469,z],.047,'white',6,true);
 }
 for(const u of [.48,length-.45]){
  const [x,z]=local(u,.17),y=height(x,z);
  for(const a of [-1,1]){
   const [X,Z]=local(u+a*.026,.17);
   box(X,y+.004+a*.026*grade,Z,.028,.006,5.80,'metal',yaw);
  }
  box(x,y+.003,z,.027,.005,5.80,'dark',yaw);
 }
}

// Fade lacquer toward a warm, worn crown and darken the joints at
// the curb. Both the bronze necks and paint stay in one existing draw.
export function finishBridgeRails(geometry,material,bridge){
 const {position:p,normal}=geometry.attributes;
 const color=new Uint8BufferAttribute(new Uint8Array(p.count*3),3,true);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),h=p.getY(i)-bridge.height(x,z);
  const u=(x-bridge.west[0])*bridge.along[0]+(z-bridge.west[2])*bridge.along[1];
  // The tube also terminates at each post. Only the four corners
  // of the 301 mm collar sit 150 mm from the post centre.
  const end=Math.min(Math.abs(u),Math.abs(u-bridge.length));
  const upward=Math.max(0,normal.getY(i));
  if(end>.145&&end<.156&&h>1.061&&h<1.115){
   color.setXYZ(i,.56+.26*upward,.273+.19*upward,.052+.076*upward);
   continue;
  }
  const patina=.061*Math.sin(6.79*u)+.043*Math.cos(3.43*u);
  const clean=Math.max(0,Math.min(1,(h-.04)*1.13));
  const light=.57+.43*clean+.25*upward+patina;
  color.setXYZ(i,.625*light,.044*light+.019*upward,.018*light+.012*upward);
 }
 geometry.setAttribute('color',color);
 material.color.set(0xffffff);material.vertexColors=true;
}

// The canal wall and the bridge share a mineral material. Tint only the
// upward faces on these two footways. The bank under the bridge stays put.
export function finishBridgeDeck(mesh,start,bridge,walkwayVertices,field){
 const {geometry,material}=mesh;
 const {position:p,color,normal}=geometry.attributes;
 for(let i=0;i<start;i++){
  const x=p.getX(i),z=p.getZ(i);
  // The road grade diverges from the bridge beyond the end posts.
  // Keep its clipped verge triangles the same colour as the deck.
  if(i>=walkwayVertices&&(normal.getY(i)<.9||Math.abs(bridge.height(x,z)-p.getY(i))>.01))continue;
  const [u,v]=bridge.relative(x,z);
  if(u< -2.2||u>bridge.length+4.1||v< -3.01||v>6.3)continue;
  if(v>2.2||v< -1.93){
   const edge=Math.min(v+3,6.25-v);
   if(edge<.421){
    const k=edge<.2?.38:.77;
    color.setXYZ(i,k,k*.935,k*.808);
   }else color.setXYZ(i,.97,.658,.529);
  }
 }
 contactSurface(geometry,material,field);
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
