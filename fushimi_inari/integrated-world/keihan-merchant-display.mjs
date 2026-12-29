import * as THREE from 'three';
import {printBounds} from './keihan-merchant-print.mjs';
import {queuePoster,posterFallback} from './shop-posters.mjs';
import {queueCup,queueGift,queueShopLamp,queueStock} from './shop-stock.mjs';
import {panelPrint} from './keihan-sign-layout.mjs';

// Painted shelves that become modelled stock in the assembled world.
const stockPrints=new Set(['bottles','shelf','kitchen']);

// Metres, origin on the registered street edge. X is the pedestrian's right
// facing the shop, +Z toward the street. Only project signs above head height.
// These pieces enter the owner's existing opaque, static cloth/print batch.
export function merchantDisplay([cx,cz],[nx,nz],floor,bounds=printBounds){
 const position=[],uv=[],color=[],pigments=new Map();
 const vertex=([x,y,z],u,v,c,light)=>{
  position.push(cx+nz*x+nx*z,floor+y,cz-nx*x+nz*z);
  uv.push(u,v);color.push(c.r*light,c.g*light,c.b*light);
 };
 function quad(a,b,c,d,tint,id='paper',low=.92,high=1,topTint=tint,left=0,right=1){
  if(!pigments.has(tint))pigments.set(tint,new THREE.Color(tint));
  if(!pigments.has(topTint))pigments.set(topTint,new THREE.Color(topTint));
  if(bounds===printBounds&&left===0&&right===1)id=panelPrint(id,a,b,d);
  const ink=pigments.get(tint),top=pigments.get(topTint),[x,v,y,t]=bounds(id??'paper');
  const u=x+(y-x)*left,s=x+(y-x)*right;
  vertex(a,u,v,ink,low);vertex(b,s,v,ink,low);vertex(c,s,t,top,high);
  vertex(c,s,t,top,high);vertex(d,u,t,top,high);vertex(a,u,v,ink,low);
 }
 function triangle(a,b,c,tint,id='paper'){
  if(!pigments.has(tint))pigments.set(tint,new THREE.Color(tint));
  const ink=pigments.get(tint),[u,v,s,t]=bounds(id);
  vertex(a,u,v,ink,.68);vertex(b,s,v,ink,.89);vertex(c,(u+s)/2,t,ink,1);
 }
 // Project a single print across a flat polygon, including its rim. Each
 // corner shares the UV of its neighbour, so the artwork survives rotation.
 function dishTop(ring,id,tint,angle){
  if(!pigments.has(tint))pigments.set(tint,new THREE.Color(tint));
  const ink=pigments.get(tint),[l,b,r,t]=bounds(id);
  const emit=i=>{
   const a=i*2*Math.PI/ring.length+angle;
   vertex(ring[i],(l+r+Math.sin(a)*(r-l))*.5,(b+t-Math.cos(a)*(t-b))*.5,ink,1);
  };
  for(let i=1;i<ring.length-1;i++){emit(0);emit(i);emit(i+1);}
 }
 function panel(x,y,z,w,h,id,tint='#ffffff',tilt=0){
  if(stockPrints.has(id)&&bounds===printBounds&&queueStock(id==='bottles'?display.shelfStock:id,frame,x,y,z,w,h))return true;
  const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2;
  if(bounds===printBounds&&queuePoster(id,[[a,u,z+tilt],[b,u,z+tilt],[b,v,z-tilt],[a,v,z-tilt]].map(([x,y,z])=>[cx+nz*x+nx*z,floor+y,cz-nx*x+nz*z])))return;
  quad([a,u,z+tilt],[b,u,z+tilt],[b,v,z-tilt],[a,v,z-tilt],tint,posterFallback[id]??id);
 }
 // Open-backed display joinery. Omit faces buried in the wall/stock. A
 // cabinet is viewed from above, a transom from below, a mullion edge-on.
 function block(x,y,z,w,h,d,tint,id,ends='both'){
  const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2;
  quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],tint,id,b<.02?.43:.78);
  if(ends!=='rail'){
   quad([l,b,k],[l,b,f],[l,t,f],[l,t,k],tint,'paper',.48,.75);
   quad([r,b,f],[r,b,k],[r,t,k],[r,t,f],tint,'paper',.48,.75);
  }
  if(ends!=='post'){
   if(y<1.7)quad([l,t,f],[r,t,f],[r,t,k],[l,t,k],tint,'paper',1,.74);
   else quad([l,b,k],[r,b,k],[r,b,f],[l,b,f],tint,'paper',.32,.62);
  }
 }
 // Two fasteners hold a projecting sign. Both printed sides face out and
 // keep the same text direction. Nothing depends on camera or frame time.
 function blade(x,y,id,h=1.36,w=.42){
  for(const dy of [-.35,.35])block(x,y+dy*h,.19,.06,.045,.38,'#372b24');
  const a=.31,b=a+w,k=y-h/2,t=y+h/2;
  block(x,y,(a+b)/2,.12,h+.07,w+.06,'#342924');
  for(const s of [-1,1]){
   const l=x+s*.063,j=s<0?a:b,m=s<0?b:a;
   quad([l,k,j],[l,k,m],[l,t,m],[l,t,j],'#ffffff',id);
  }
 }
 // One fold instead of a flat sheet and a detached narrow return.
 // Keep a continuous UV across the crease, even for individual letters.
 function noren(x,y,z,w,h,n,tint,id='linen'){
  const step=w/n,depth=Math.min(.019,h*.059,step*.073);
  for(let j=0;j<n;j++){
   const a=x-w/2+step*j+.012,b=a+step-.024;
   const phase=j*2.4+x,fold=.5+.14*Math.sin(phase);
   const print=Array.isArray(id)?id[j]:id;
   const hem=y-h+depth*.63*Math.sin(phase);
   const ridge=a+(b-a)*fold;
   const bottom=[ridge,hem-.005,z+depth],top=[ridge,y,z+.23*depth];
   const shade=.81+.082*Math.cos(phase);
   quad([a,hem,z-depth*.63],bottom,top,[a,y,z],tint,print,shade,.52,tint,0,fold);
   quad(bottom,[b,hem+.007,z-depth*.38],[b,y,z],top,tint,print,1.04,.73,tint,fold,1);
  }
 }
 function lantern(x,y,z,tint='#e75031',r=.125,hook=2.45){
  const point=(a,b,s)=>[x+Math.sin(a)*s*r,y+b*r,z+Math.cos(a)*s*r];
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,b=a+Math.PI/4;
   // Place the two print seams at the sides of the cylinder so the
   // inscription faces the path on one side and the counter on the other.
   const u=(i+2)%4;
   quad(point(a,-.72,1),point(b,-.72,1),point(b,.72,1),point(a,.72,1),tint,'lantern',1,1.28,tint,u/4,(u+1)/4);
   for(const s of [-1,1]){
    const c=s>0?a:b,d=s>0?b:a;
    quad(point(c,.72*s,1),point(d,.72*s,1),point(d,1.13*s,.62),point(c,1.13*s,.62),tint,'paper',.98,.42);
   }
  }
  for(const s of [-1,1])block(x,y+r*1.17*s,z,r*1.18,.04,r*1.18,'#241f19');
  if(hook>y+r)block(x,(hook+y+r)/2,z,.014,hook-y-r,.014,'#241f19','paper','post');
 }
 function finish(){
  if(!position.length)return null;
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  g.computeVertexNormals();return g;
 }
 const frame={c:[cx,cz],n:[nx,nz],floor};
 // Shops name what stands on their shelves; the default is a mixed bar.
 const display={quad,triangle,dishTop,panel,block,noren,blade,lantern,finish,shelfStock:'mixed',
  cup:(x,y,z,tint)=>queueCup(frame,x,y,z,tint),gift:item=>queueGift(frame,item),
  // An open front of width w: its goods read the traced light of a shop, and
  // one lamp hangs in every 3 m or so behind the lintel.
  recess(w){frame.recess=w/2;const n=Math.max(1,Math.round(w/3.2));for(let i=0;i<n;i++)queueShopLamp(frame,((i+.5)/n-.5)*w,2.2,-.42);}};
 return display;
}

// A stock row uses the same shelf datum for supports, cartons and paper obi.
// Never let a shelf float behind the recess or put stock on the public side.
export function boxedStock(d,x,base,z,w,n,colors,print,packed=false){
 const step=w/n,a=step*.87,h=Math.min(.17,step*.72);
 d.block(x,base-.025,z,w+.04,.05,.28,'#af7652','board','rail');
 for(let j=0;j<n;j++){
  const u=x+(j-(n-1)/2)*step,tone=colors[j%colors.length];
  const lettered=print==='foxPack'||print==='wrappers'||print==='teaWrap';
  const kind=lettered?'plain':['floral','brocade','kamiWrap'].includes(print)?'paper':(j+Math.round(base*5))%4===2?'cloth':'box';
  const item={x:u,y:base,z,w:packed?step*.965:a,h:h*(packed?1-.02*(j%2):1-.085*((j+Math.round(base*7))%3)),d:.19,tint:tone,style:kind};
  if(d.gift?.(item)){
   if(lettered)d.panel(u,base+item.h*.5,z+.0975,item.w*.86,item.h*.74,print);
   continue;
  }
  // In a packed row the cartons share closed ends and a continuous top.
  // Only the two outside cheeks are exposed to a pedestrian at the jamb.
  if(packed){
   d.block(u,base+h/2,z,step,h,.19,tone,print||'gift','rail');
   if(j===0||j===n-1){
    const s=j===0?-1:1,l=x+s*w/2,a=z+s*.095,b=z-s*.095;
    d.quad([l,base,a],[l,base,b],[l,base+h,b],[l,base+h,a],tone,'paper',.46,.74);
   }
   continue;
  }
  const rise=h*(1-.085*((j+Math.round(base*7))%3));
  const depth=.186+.014*Math.cos(u*19+base*12);
  d.block(u,base+rise/2,z,a,rise,depth,tone,print||'gift');
  if(!print&&base+rise/2<1.7){
   const l=u+.062*a,r=u+.272*a,y=base+rise+.0015;
   d.quad([l,y,z+depth/2],[r,y,z+depth/2],[r,y,z-depth/2],[l,y,z-depth/2],tone);
  }
 }
}

// Open tray with rice or tea bowl silhouettes, coloured contents, and a
// narrow turned lip. Flat tops and shaded skirts keep the work per bowl low.
export function lacquerTray(d,x,base,z,w,n,tint,fill,dish='broth'){
 d.block(x,base+.018,z,w,.036,.27,'#421f17','board');
 for(let j=0;j<n;j++){
  const u=x+(j-(n-1)/2)*w/n,r=Math.min(.108,w/n*.46);
  const liquid=dish==='teaFoam',size=liquid?.79:1,height=liquid?.154:.14,sides=n>=4?6:8;
  const p=(i,k,y)=>[u+size*r*k*Math.sin(i*2*Math.PI/sides),base+y,z+size*r*k*Math.cos(i*2*Math.PI/sides)];
  const lip=Array.from({length:sides},(_,i)=>p(i,1,height));
  for(let i=0;i<sides;i++){
   const a=(i+2)%(sides/2);
   d.quad(p(i,liquid?.71:.48,.036),p(i+1,liquid?.71:.48,.036),lip[(i+1)%sides],lip[i],tint,'porcelain',.28,1.21,tint,2*a/sides,2*(a+1)/sides);
  }
  d.dishTop(lip,dish,liquid||dish==='riceGrain'?fill:'#fff9eb',j*2.39+base*9);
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
