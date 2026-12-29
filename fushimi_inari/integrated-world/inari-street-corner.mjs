import * as THREE from 'three';
import {merchantDisplay} from './keihan-merchant-display.mjs';
import {monumentFox} from './inari-monument-fox.mjs';
import {applyMerchantPrint} from './keihan-merchant-print.mjs';
import {southStreetServices} from './inari-utility-lines.mjs';

export function shrineCornerFence(ways){
 const fence=ways.find(w=>w.id==='way/1119369980'),points=fence?.points;
 if(points?.length!==5||fence.tags?.fence_type!=='post_and_rail'||Number(fence.tags.height)!==1.5)return;
 const corners=[[-149.991,18.19],[-149.872,26.015],[-145.649,25.949],[-145.767,18.123]];
 if(points.every(([x,z],i)=>Math.hypot(x-corners[i%4][0],z-corners[i%4][1])<.015))return points;
}

// Keep the three hand-built granite pieces, their interaction and collider
// together. The original stone followed the compressed approach, 49 m away
// from the surveyed memorial after the first torii was realigned.
function movePillar(group,interactables,colliders,x,y,z,granite){
 const shafts=interactables.filter(o=>o.userData.interactable?.title?.startsWith('Shagōhyō'));
 const solids=colliders.filter(c=>c.type==='box'&&c.args.at(-1)==='shagohyo_pillar');
 if(shafts.length!==1||solids.length!==1)return false;
 const shaft=shafts[0],source=shaft.parent;
 if(!source||shaft.position.distanceTo(new THREE.Vector3(-5.8,3.25,45.2))>.001)return false;
 const pieces=source.children.filter(o=>o.isMesh&&Math.hypot(o.position.x+5.8,o.position.z-45.2)<.001)
  .sort((a,b)=>a.position.y-b.position.y);
 if(pieces.length!==3||pieces[2]!==shaft||Math.abs(pieces[0].position.y-.225)>.001||Math.abs(pieces[1].position.y-.65)>.001)return false;
 const old=shaft.getWorldPosition(new THREE.Vector3());
 if(Math.hypot(old.x-solids[0].args[0],old.z-solids[0].args[1])>.01)return false;
 const yaw=-Math.PI*.56;
 for(const [i,part]of pieces.entries()){
  group.add(part);
  part.material=granite;
  part.rotation.set(0,yaw,0);
  part.position.set(x,y+[.59,.993,3.183][i],z);
  part.scale.y=i===2?.8375:1;
  part.updateMatrix();
 }
 // Replace the repeated, unrelated engraving with local shrine lettering.
 shaft.name='Shagōhyō · node/10237876230';
 const inscription=merchantDisplay([x,z],[Math.sin(yaw),Math.cos(yaw)],y);
 inscription.panel(0,3.183,.393,.777,3.99,'shagohyo');
 // Only the public road and avenue are walkable. Read from across the
 // setback without opening the private bed, crossing or changing paths.
 Object.assign(shaft.userData.interactable,{prompt:'Read the stone pillar',reach:6.23,cooldownMs:1200,
  directAction:()=>'伏見稲荷大社 · Fushimi Inari Taisha. This granite pillar marks the shrine’s main approach.'});
 solids[0].args=[x,z,.79,.79,yaw,y+.36,y+5.198,'shagohyo_pillar'];
 return inscription.finish();
}

// Standing metalwork and the wooden base of the roofed lantern share the
// same paper-white swatch as the street shops. Each beam ends at a post.
function fittings(parts,lit){
 function put(g,colour,print='paper',glow=false){
  applyMerchantPrint(g,print);
  const rgb=new THREE.Color(colour),n=g.attributes.position.count,c=new Float32Array(n*3);
  for(let j=0;j<n;j++)rgb.toArray(c,j*3);
  g.setAttribute('color',new THREE.BufferAttribute(c,3));
  (glow?lit:parts).push(g);
 }
 function box(x,y,z,w,h,d,tint,yaw=0,id){
  put(new THREE.BoxGeometry(w,h,d).rotateY(yaw).translate(x,y,z),tint,id);
 }
 function stem(a,b,r,tint,n=6,tip=r){
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
  const g=new THREE.CylinderGeometry(tip,r,delta.length(),n,1,true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()));
  put(g.translate(...start.lerp(end,.5).toArray()),tint);
 }
 return {put,box,stem};
}

function enclosure(ring,y,{box},colliders){
 const red='#ea401d',black='#292429';
 const bed=merchantDisplay([0,0],[0,1],y);
 // The granite revetment has broad, irregular joints. Course ends share
 // each rail's true slope at the four corners of this OSM rectangle.
 for(let j=0;j<4;j++){
  const [a,b]=ring[j],[u,v]=ring[j+1],dx=u-a,dz=v-b;
  const len=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),n=Math.round(len/.585);
  const rail=(h,t,w,c,id)=>box(a+dx/2,y+h,b+dz/2,len,t,w,c,yaw,id);
  rail(.247,.821,.241,'#554f49');
  rail(.667,.083,.263,black);
  const count=Math.round(len/.842);
  const stone=(k,side,top)=>{
   const edge=k===0||k===count;
   const seam=edge?0:.124*Math.sin(k*2.148+j*1.81);
   const t=(k+(seam+side*.008)*(top?1:-.64)+side*.024)/count;
   const r=top?.131:.151;
   return [a+t*dx-dz*r/len,top?.631:-.161,b+t*dz+dx*r/len];
  };
  for(let i=0;i<count;i++){
   const colour=['#a39683','#817766','#7b7267','#8f8576'][(i+j)%4];
   bed.quad(stone(i,1,false),stone(i+1,-1,false),stone(i+1,-1,true),stone(i,1,true),colour,'board',.42,1);
  }
  for(const h of [.761,1.287])rail(h,.082,.088,red);
  for(let i=0;i<n;i++){
   const x=a+dx*i/n,z=b+dz*i/n;
   const p=(a,b,h)=>[x+(a*dx-b*dz)/len,h,z+(a*dz+b*dx)/len];
   for(const [u,v]of [[-1,1],[1,1],[1,-1],[-1,-1]]){
    const a=(r,h)=>p(u*r,v*r,h),b=(r,h)=>p(v*r,-u*r,h);
    bed.quad(a(.059,.67),b(.059,.67),b(.059,1.396),a(.059,1.396),red,'paper',.67,1);
    bed.quad(a(.069,1.392),b(.069,1.392),b(.069,1.521),a(.069,1.521),black);
    bed.triangle(a(.069,1.521),b(.069,1.521),p(0,0,1.55),black);
   }
  }
  colliders.push({type:'box',args:[a+dx/2,b+dz/2,len/2,.131,yaw,y-.15,y+1.552,'shagohyo_rail']});
 }
 bed.quad(...ring.slice(0,4).map(([x,z])=>[x,.594,z]),'#846d52','tile');
 return bed.finish();
}

function lantern(x,y,z,{box,put}){
 const red='#df4419',ink='#304548',gold='#eda443',green='#388366';
 box(x,y+.088,z,1.07,.359,1.07,'#979389',0,'tile');
 box(x,y+.403,z,.78,.3,.78,'#aaa69c');
 box(x,y+1.396,z,.307,1.713,.307,red);
 for(const [h,w,t,c]of [[2.23,.75,.14,red],[2.31,.63,.048,gold],[2.399,.82,.136,green],[3.06,.961,.161,red],[3.16,1.173,.087,ink]]){
  box(x,y+h,z,w,t,w,c);
 }
 put(new THREE.BoxGeometry(.677,.585,.677).translate(x,y+2.731,z),'#d4e8db','paper',true);
 for(const side of [-1,1]){
  for(const u of [-.342,0,.342]){
   box(x+u,y+2.73,z+.355*side,.047,.59,.054,green);
   box(x+.355*side,y+2.73,z+u,.054,.59,.047,green);
  }
 }
 box(x,y+2.713,z,.754,.048,.754,green);
 const hip=merchantDisplay([x,z],[0,1],y);
 for(let j=0;j<4;j++){
  const p=(u,v,h)=>{
   const a=j*Math.PI/2,s=Math.sin(a),c=Math.cos(a);
   return [u*c+v*s,h,-u*s+v*c];
  };
  for(let i=-3;i<3;i++){
   const e=t=>.135*t*t/9;
   const edge=(t,h)=>p(t*.239,.72,h+e(t)),top=t=>p(t*.082,.107,3.594);
   hip.quad(edge(i,3.16),edge(i+1,3.16),edge(i+1,3.248),edge(i,3.248),ink,'board');
   hip.quad(edge(i,3.248),edge(i+1,3.248),top(i+1),top(i),'#487165','tile');
  }
 }
 box(x,y+3.616,z,.651,.095,.243,ink);
 return hip.finish();
}

function streetFurniture(ground,{box,stem,put},colliders){
 const metal='#3b4941';
 // The guard booth, entrance planting and short timber barricades belong
 // to the visitor drive. No continuous pipe rail crosses the hedge.
 const poles=[[-153.21,26.47],[-152.771,50.81]].map(([x,z])=>[x,ground(x,z),z]);
 for(const [x,y,z]of poles){
  stem([x,y-.2,z],[x,y+8.408,z],.178,'#908781',9,.114);
  box(x,y+8.406,z,.211,.079,.211,'#615d53');
  for(const h of [6.26,7.56])box(x,y+h,z,1.491,.083,.082,metal);
  for(const h of [.28,1.127,4.292,5.658,7.24])box(x,y+h,z,.318,.065,.318,metal);
  colliders.push({type:'cylinder',args:[x,z,.179,y-.19,y+8.45,'jr_globe_pole']});
  for(const side of [-1,1]){
   const a=[x,y+4.594,z],b=[x-.952,y+5.007,z+side*.516];
   stem(a,b,.043,metal);
   stem([x-.952,y+4.842,b[2]],[x-.952,y+5.279,b[2]],.048,metal);
   stem([b[0],y+5.258,b[2]],[b[0],y+5.351,b[2]],.079,metal,8,.121);
   put(new THREE.SphereGeometry(.219,10,6).translate(b[0],y+5.509,b[2]),'#fbf6e6','paper',true);
  }
 }
 // One short span with a central sag. Every run ends at a crossarm.
 for(const [h,u]of [[6.26,-.571],[6.26,.616],[7.56,-.535],[7.56,.348]]){
  const [[x,y,z],[a,b,c]]=poles;
  const p=t=>[x+(a-x)*t+u,y+h+(b-y)*t-1.39*t*(1-t),z+(c-z)*t];
  for(let i=0;i<6;i++)stem(p(i/6),p((i+1)/6),.016,metal,4);
 }
 return poles[1];
}

export function shrineStreetCorner(group,features,ground,colliders,barriers,interactables,granite,facades){
 const ring=shrineCornerFence(barriers?.ways??[]);
 const marker=features.pois?.find(o=>o.id==='node/10237876230'&&o.tags?.inscription==='伏見稲荷大社');
 if(!ring||!marker||!granite)return;
 const [x,,z]=marker.point;
 if(Math.hypot(x+148.276,z-19.191)>.015)return;
 const y=ground(x,z),shaft=movePillar(group,interactables??[],colliders,x,y,z,granite);
 if(!shaft)return;
 const parts=[shaft],litParts=[],out=fittings(parts,litParts);
 parts.push(enclosure(ring,y,out,colliders));
 monumentFox(parts,-148.83,y+.582,23.139);
 for(const [lx,lz]of [[-146.93,15.99],[-146.77,5.431]]){
  const ly=ground(lx,lz);
  parts.push(lantern(lx,ly,lz,out));
  colliders.push({type:'box',args:[lx,lz,.535,.535,0,ly-.09,ly+3.7,'shagohyo_lantern']});
 }
 const lastPole=streetFurniture(ground,out,colliders);
 southStreetServices(parts,out,ground,colliders,facades,lastPole);
 return {parts,litParts};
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
