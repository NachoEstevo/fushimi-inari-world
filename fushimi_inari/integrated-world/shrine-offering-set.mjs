import {turnedBands} from './peak-worship.mjs';

// What people leave at Inari altars: rice, salt, water and sake in white
// porcelain, sakaki in a pair of vases, and fried tofu for the foxes. The
// arrangement on each table is interpretive; no dedication is depicted.
// Every piece goes into the caller's vertex-colour batch, so it adds no draw.
const glaze=0xfffaec,cool=0xe3e1d6,wood=0xdcb27c;

export function sakakiVase(face,x,y,z,seed=0,size=1){
 const s=size;
 turnedBands(face,x,z,[[y,.026*s,cool],[y+.01*s,.030*s,glaze],[y+.055*s,.034*s,glaze],[y+.10*s,.020*s,glaze],[y+.125*s,.025*s,0x4a4a3c],[y+.12*s,0]],8);
 // Glossy leaves in two ranks around three thin stems.
 for(let i=0;i<15;i++){
  const a=i*2.4+seed,h=y+(.135+.0145*i)*s,r=(.030+.022*((i*5)%3))*s,c=Math.cos(a),n=Math.sin(a);
  const w=.017*s,l=.062*s,lift=.030*s;
  const p=(u,v,k)=>[x+c*(r+u)-n*v,h+k,z+n*(r+u)+c*v];
  face([p(-.02*s,0,-.012*s),p(l*.45,-w,lift*.5),p(l,0,lift*.75),p(l*.45,w,lift*.6)],i%3?0x35602f:0x4d7d3c,i%2?1:.86);
 }
 for(let i=0;i<3;i++){const a=i*2.1+seed,c=.012*s;face([[x-.003,y+.11*s,z],[x+.003,y+.11*s,z],[x+Math.sin(a)*c*2+.003,y+.32*s,z+Math.cos(a)*c*2],[x+Math.sin(a)*c*2-.003,y+.32*s,z+Math.cos(a)*c*2]],0x5a4a2c);}
}

function dish(face,x,y,z,r=.052){
 turnedBands(face,x,z,[[y,r*.55,cool],[y+.008,r*.6,glaze],[y+.020,r,glaze],[y+.022,r*.86,cool],[y+.014,r*.7,cool],[y+.014,0]],10);
}
export function saltDish(face,x,y,z){
 dish(face,x,y,z);turnedBands(face,x,z,[[y+.014,.034,0xfdfdf8],[y+.060,.006,0xffffff],[y+.062,0]],10);
}
// Small water jar whose lid ends in a drop-shaped knob.
export function waterJar(face,x,y,z){
 turnedBands(face,x,z,[[y,.020,cool],[y+.008,.024,glaze],[y+.030,.040,glaze],[y+.052,.036,cool],[y+.056,.039,glaze],[y+.068,.020,glaze],[y+.076,.008,glaze],[y+.086,.010,glaze],[y+.096,0]],10);
}
export function friedTofu(face,x,y,z){
 dish(face,x,y,z,.078);
 for(let i=0;i<3;i++){
  const a=.5+i*.34,c=Math.cos(a),s=Math.sin(a),b=y+.019+i*.017,t=b+.017;
  const p=(u,v,k)=>[x+u*c-v*s,k,z+u*s+v*c],q=[[-.055,-.036],[.055,-.036],[.055,.036],[-.055,.036]];
  face(q.map(([u,v])=>p(u*.93,v*.93,t)),0xd79a45,1.04-.05*i);
  for(let j=0;j<4;j++){const m=q[j],n=q[(j+1)%4];face([p(...m,b),p(...n,b),p(n[0]*.93,n[1]*.93,t),p(m[0]*.93,m[1]*.93,t)],0xb5742c);}
 }
}
// Plain cypress stand with fruit, larger at the bottom of the pile.
export function fruitStand(face,x,y,z,apples=false){
 turnedBands(face,x,z,[[y,.058,wood],[y+.062,.058,wood],[y+.063,.095,0xf0cc97],[y+.088,.100,0xe8c18a],[y+.088,.090,0xc99a62],[y+.070,.086,0xe8c18a],[y+.070,0]],4);
 const r=apples?.036:.031,tint=apples?0xb92a24:0xe98a1f,light=apples?0xd65a35:0xf6a63a,b=y+.071;
 const at=[[-.034,-.026,0],[.034,-.026,0],[0,.034,0],[0,-.004,1]];
 for(const [u,v,k]of at){
  const h=b+k*r*1.45;
  turnedBands(face,x+u,z+v,[[h,r*.45,tint],[h+r*.35,r*.92,tint],[h+r*.95,r,light],[h+r*1.55,r*.74,light],[h+r*1.8,r*.25,0x6a7c33],[h+r*1.72,0]],8);
 }
}
export function sakeBottle(face,x,y,z,dark=true){
 const g=dark?0x3a2416:0x2f5236,hi=dark?0x6d4323:0x4d7d52;
 turnedBands(face,x,z,[[y,.044,g],[y+.012,.049,g],[y+.062,.049,0xf4ecd8],[y+.185,.0495,hi],[y+.232,.049,hi],[y+.285,.030,g],[y+.318,.017,g],[y+.372,.0155,0xc2362b],[y+.378,.019,0xefe6cf],[y+.402,.019,0xefe6cf],[y+.404,0]],10);
}
export function cupSake(face,x,y,z){
 turnedBands(face,x,z,[[y,.027,0xbdd3da],[y+.018,.029,0x2f5f9c],[y+.058,.029,0xd4e2e3],[y+.076,.029,0xc9c9c2],[y+.084,.030,0xe0e0da],[y+.084,0]],9);
}

// One table: tall pieces stand at the back, small dishes in front of them.
// `w` and `d` are the free half-extents around the centre.
export function offeringTable(face,x,y,z,w,d,seed=0){
 const mirror=seed%2?-1:1,u=k=>x+k*w*mirror;
 sakakiVase(face,x-w*.90,y,z-d*.62,seed);sakakiVase(face,x+w*.90,y,z-d*.62,seed+1.7);
 sakeBottle(face,u(-.42),y,z-d*.66,seed%2===0);sakeBottle(face,u(-.20),y,z-d*.74,seed%2===1);
 fruitStand(face,u(.40),y,z-d*.58,seed%2===1);
 friedTofu(face,u(-.52),y,z+d*.62);
 waterJar(face,u(-.12),y,z+d*.66);saltDish(face,u(.14),y,z+d*.70);
 cupSake(face,u(.42),y,z+d*.60);cupSake(face,u(.56),y,z+d*.68);
}

// Build the gift at the tail of the same opaque batch. A visit changes
// only the submitted range, without uploading new vertices or materials.
export function finishOffering(panels,group,materials,targets,action,addGift){
 const resting=panels.vertexCount;
 addGift();
 const count=panels.vertexCount,triangles=panels.finish(group,materials,action.title);
 const mesh=group.children.at(-1),geometry=mesh.geometry;
 geometry.setDrawRange(0,resting);
 if(targets){
  const {message,sound,effect,...details}=action;
  const available=()=>geometry.drawRange.count===resting;
  mesh.userData.interactable={
   ...details,language:'en',isAvailable:available,
   directAction(){
    if(!available())return;
    geometry.setDrawRange(0,count);
    if(sound)effect?.(sound);
    return message;
   }
  };
  targets.push(mesh);
 }
 return {mesh,triangles};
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
