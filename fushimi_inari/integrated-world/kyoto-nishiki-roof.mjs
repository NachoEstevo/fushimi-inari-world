import {shopFrame} from './kyoto-shop-wares.mjs';
import {marketZ,streets} from './kyoto-nishiki-plan.mjs';
import {marketAspect} from './kyoto-nishiki-paint.mjs';

const frame='#66594a',aluminium='#c2b8a4',charcoal='#40352a',red='#ae3126',white='#fff6d7';
const profile=[[-2.425,3.993],[-2.1,4.846],[-1.263,5.561],[0,5.898],[1.263,5.561],[2.1,4.846],[2.425,3.993]];

// On the market street the barrel vault runs uninterrupted over the
// cross streets. Each strip has baked mullions; raised ribs mark the bays.
function arch(p,x,ground,section){
 const z=marketZ(x),y=ground(x,z);
 const at=(u,h,v=0)=>[x+v,y+h,z+u];
 for(let j=0;j<6;j++){
  const [u,a]=profile[j],[v,b]=profile[j+1];
  p.quad(at(u,a-.147),at(v,b-.147),at(v,b+.077),at(u,a+.077),frame);
 }
 if(!section)return;
 p.quad(at(-2.403,3.941),at(2.403,3.941),at(2.403,4.028),at(-2.403,4.028),frame);
 for(const d of [-1,1]){
  p.quad(at(1.238*d,4.022),at(1.328*d,4.022),at(.72*d,5.676),at(.638*d,5.689),aluminium);
 }
}

export function marketRoof(p,ground,east){
 const first=east?3:0;
 for(let k=first;k<first+3;k++){
  const a=k?streets[k][0]:-916.658,b=k===5?-534.007:streets[k+1][0];
  const n=Math.round((b-a)/5.731),d=(b-a)/n;
  for(let i=0;i<n;i++){
   const x=a+i*d,u=x+d,z=marketZ(x),v=marketZ(u),y=ground(x,z),h=ground(u,v);
   const left=(side,t)=>[x,y+t,z+side],right=(side,t)=>[u,h+t,v+side];
   for(let j=0;j<6;j++){
    const [l,r]=profile[j],[m,s]=profile[j+1];
    // Alternating slivers of clear glazing and warm coloured glass.
    const glass=(j===0||j===5)&&i%3===0?'sky':'canopy';
    p.quad(left(l,r),right(l,r),right(m,s),left(m,s),j===2||j===3?'#fffbed':'#eadcca',glass);
   }
   arch(p,x,ground,i%3===1);
   p.quad(left(1.904,.131),right(1.904,.131),right(-1.904,.131),left(-1.904,.131),'#f4ede2','floor');
   for(const side of [-1,1]){
    const w=2.103*side;
    p.quad(left(w,3.842),right(w,3.842),right(w,4.92),left(w,4.92),charcoal);
    p.quad(left(w,3.856),right(w,3.856),right(w*.873,3.87),left(w*.873,3.87),frame);
   }
  }
 }
 if(east)arch(p,-534.007,ground,false);
 for(const [i,[x]]of streets.slice(1,6).entries()){
  if((i>=2)!==east)continue;
  const z=marketZ(x),y=ground(x,z);
  for(const d of [-1,1]){
   const f=shopFrame(p,{x:x+3.026*d,z,a:d*Math.PI/2},y);
   f.box(0,4.135,0,3.94,.123,.133,charcoal);
   f.panel(0,4.61,.049,1.352,1.352/marketAspect('street'+(i+1)),'street'+(i+1));
   f.face(0,4.163,.072,1.41,.066,white,'lamp');
   f.face(0,4.605,-.019,1.41,.946,frame);
   p.panel(...f.pt(0,4.61,-.051),1.352,1.352/marketAspect('street'+(i+1)),'street'+(i+1),'#fff',-d*Math.PI/2);
  }
 }
 {
  const [x,d]=east?[-534.007,1]:[-916.658,-1];
  const z=marketZ(x),y=ground(x,z);
  const {box,panel,face,shaft}=shopFrame(p,{x,z,a:d*Math.PI/2},y);
  for(const side of [-1,1]){
   const u=side*1.951;
   box(u,2.065,0,.214,4.247,.278,red);
   box(u,.351,0,.337,.727,.346,frame);
   box(u,3.217,0,.25,.106,.31,aluminium);
   shaft([u,3.539,0],[side*1.293,4.765,0],.082,red,4);
   panel(u,2.231,.19,.401,.401/marketAspect('flag'),'flag');
  }
  box(0,4.099,0,4.155,.181,.279,red);
  box(0,4.149,.091,2.819,1.277,.134,charcoal);
  panel(0,4.149,.17,2.716,2.716/marketAspect('entrance'),'entrance');
  face(0,3.511,.167,2.866,.049,white,'lamp');
 }
}

// Teramachi and Shinkyōgoku run north-south. The torii sits in the
// uncovered alley between them, open to the sky.
export const arcades=[
 {x:-529.894,z:-4217.806,r:4.165,h:7.862,length:75.5},
 {x:-500.41,z:-4216.671,r:2.756,h:6.936,length:73.8}
];

export function arcadeRoof(p,ground,row){
 const {x,z,r,h,length}=row;
 const wide=r>3,n=12,l=length/n;
 const rim=(s,t,offset=0)=>{
  const u=x+Math.sin(t)*r,b=z+s;
  return [u,ground(x,b)+h+Math.cos(t)*r*.745+offset,b];
 };
 const step=Math.PI/6;
 for(let j=0;j<6;j++){
  const a=step*j-Math.PI/2,b=a+step;
  for(let i=0;i<n;i++){
   const start=i*l-length/2,end=start+l;
   p.quad(rim(start,a),rim(end,a),rim(end,b),rim(start,b),wide?'#e4eef4':'#f1f0df','sky');
   p.quad(rim(start,a,-.185),rim(start,b,-.185),rim(start,b,.023),rim(start,a,.023),wide?'#406751':frame);
  }
 }
 for(let i=1;i<n;i+=2){
  const v=z+i*l-length/2;
  const f=shopFrame(p,{x,z:v,a:0},ground(x,v));
  f.box(0,h-.123,0,r*2,.218,.188,wide?'#416155':frame);
  for(const side of [-1,1]){
   f.shaft([r*side*.88,h-.15,0],[side*.65,h+r*.66,0],.059,aluminium,3);
   f.shaft([r*side*.64,h-.09,0],[r*side*.64,h-.683,0],.032,frame,3);
   f.box(r*side*.64,h-.783,0,.421,.264,.421,aluminium);
   f.shelf(r*side*.64,h-.924,0,.408,.398,white,'lamp');
  }
 }
 for(const dir of [-1,1]){
  const u=z+dir*l*1.31,y=ground(x,u)+h-1.575;
  const f=shopFrame(p,{x,z:u,a:0},y);
  const w=wide?4.062:2.764,key=wide?'mall':'street7',size=w/marketAspect(key);
  f.box(0,0,0,w+.211,size+.162,.18,frame);
  for(const side of [-1,1]){
   f.shaft([side*w*.403,size*.5,0],[side*w*.403,1.706+r*.68,0],.036,frame,3);
   p.panel(x,y,u+side*.098,w,size,key,'#fff',side===1?0:Math.PI);
  }
 }
}

export function marketShelter(cover,ground){
 for(const [k,[x]] of streets.slice(0,6).entries()){
  const a=k?x:-916.658,b=k===5?-534.007:streets[k+1][0];
  const z=marketZ(a),v=marketZ(b),y=ground(a,z),h=ground(b,v);
  cover.push({id:'nishiki-'+k,floor:Math.min(y,h)-.12,roofY:Math.max(y,h)+5.911,
   points:[[a,y,z-2.399],[b,h,v-2.399],[b,h,v+2.399],[a,y,z+2.399]]});
 }
 for(const {x,z,r,h,length} of arcades){
  const v=z-length/2,u=z+length/2,y=ground(x,z);
  cover.push({id:'arcade-'+x,floor:y-.581,roofY:y+h+r*.745,points:[[x-r,y,v],[x+r,y,v],[x+r,y,u],[x-r,y,u]]});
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
