import * as THREE from 'three';
import {shoreline} from './kyoto-okazaki-inlay.mjs';
import {canalY} from './kyoto-okazaki-grade.mjs';
import {bridgeEdges,bridgeRise,incline,axis} from './kyoto-okazaki-profile.mjs';
import {canopy} from './kyoto-okazaki-gardens.mjs';

function surface(o,ids){
 const vertices=[],indices=[];
 for(const i of ids){
  const {ring}=o.plan.pools[i],offset=vertices.length/3;
  const pts=ring.map(([x,z])=>new THREE.Vector2(x,z));
  for(const [a,b,c]of THREE.ShapeUtils.triangulateShape(pts,[]))indices.push(offset+c,offset+b,offset+a);
  for(const [x,z]of ring)vertices.push(x,canalY(x,z),z);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
 const water=new THREE.Mesh(g,o.water);
 water.name='Okazaki · Lake Biwa Canal '+ids[0];water.matrixAutoUpdate=false;
 return water;
}

export function deck(p,b,ground){
 const broad=b.left+b.right>11,road=b.left+b.right>5.5;
 const n=Math.ceil(b.d/(road?2.83:1.856)),lead=b.id===267446936;
 const at=(u,t,y=0)=>{
  const s=b.d*u/n,[x,z]=b.at(s,t);
  return [x,ground(x,z)+bridgeRise(b,s)+y,z];
 };
 const lower=broad?-.599:-.284,trim=broad?'#736861':'#665543';
 const edge=(u,j)=>bridgeEdges(b,u/n)[j>0?1:0]*j;
 for(let i=0;i<n;i++){
  const a=edge(i,-1),c=edge(i,1),d=edge(i+1,-1),e=edge(i+1,1);
  p.quad(at(i,a),at(i,c),at(i+1,e),at(i+1,d),road?'#585651':'#968373','gravel',.952,.933);
  p.quad(at(i,a,lower),at(i,c,lower),at(i+1,e,lower),at(i+1,d,lower),'#59524d');
  for(const j of [-1,1]){
   const t=edge(i,j),v=edge(i+1,j),w=broad?j*2.846:0;
   const start=at(i,t),end=at(i+1,v);
   p.quad(at(i,t,lower),at(i+1,v,lower),end,start,'#beb5a4','granite');
   if(broad){
    p.quad(at(i,t,.043),at(i,t-w,.043),at(i+1,v-w,.043),at(i+1,v,.043),'#cfbfaa','paver');
    p.beam(at(i,t-w,.049),at(i+1,v-w,.049),.057,'#e0d9c7');
    if(i%2===0)p.beam(at(i,0,.016),at(i+.777,0,.016),.043,'#eee2c9');
   }
   const last=lead&&j<0?n-1:n;
   if(i>=last)continue;
   const h=broad?.931:.847;
   p.beam(at(i,t,h),at(i+1,v,h),.076,trim,5);
   p.beam(at(i,t,.254),at(i+1,v,.254),.078,trim);
   p.beam(at(i,t,-.017),at(i,t,h+.048),.106,trim,5,true);
   if(i===last-1)p.beam(at(i+1,v,-.017),at(i+1,v,h+.048),.106,trim,5,true);
   for(let k=1;k<5;k++){
    const u=i+k/5,r=t+(v-t)*k/5;
    p.beam(at(u,r,.235),at(u,r,h),.033,trim);
   }
   if(broad&&!lead&&(i===1||i===n-2)){
    const [x,y,z]=start;
    p.beam(start,[x,y+2.88,z],.107,'#365147',7);
    p.box(x,y+2.858,z,.443,.172,.456,'#534937');
    p.box(x,y+3.243,z,.363,.665,.367,'#d5b877');
    for(const sign of [-1,1]){
     p.panel(x,y+3.209,z+.192*sign,.377,.613,'lantern','#fff5cb',sign>0?0:Math.PI);
     p.panel(x+.192*sign,y+3.209,z,.377,.613,'lantern','#fff5cb',sign*Math.PI/2);
    }
    p.box(x,y+3.58,z,.566,.117,.566,'#315647');
    p.box(x,y+3.673,z,.311,.099,.311,'#385c51');
   }
  }
 }
}

function sector(x,z){
 if(x<707&&z< -4982)return 0;
 if(x<900&&z> -4982)return 3;
 if(x<1108)return 1;
 return 2;
}

function edging(p,o,part,banks){
 const {ground,plan}=o;
 for(const [x,z,u,v]of banks[part]){
  const line=axis(x,z,u,v);
  const at=(s,h=0,water=false)=>{
   const [a,b]=line.at(s);
   return [a,(water?canalY(a,b):ground(a,b))+h,b];
  };
  p.quad(at(0,-.383,true),at(line.d,-.383,true),at(line.d,.041),at(0,.041),
   '#aca390','granite',.444,.879);
  p.quad(at(0,-.166,true),at(line.d,-.166,true),at(line.d,.195,true),at(0,.195,true),
   '#4e5741','aged8x4',.528,.897);
  const strip=(h,r,c)=>p.quad(at(0,h-r),at(line.d,h-r),at(line.d,h+r),at(0,h+r),c);
  strip(.032,.122,'#b4ab99');
  if(plan.bridges.some(b=>{
   if(Math.abs(b.x-x)>39||Math.abs(b.z-z)>39)return false;
   const pt=line.at(line.d*.5),[l,r]=bridgeEdges(b,Math.min(1,Math.max(0,b.s(...pt)/b.d)));
   return b.s(...pt)>-3&&b.s(...pt)<b.d+3&&b.t(...pt)>-l-2.783&&b.t(...pt)<r+2.783;
  }))continue;
  if(part!==3){
   strip(.844,.036,'#485044');
   strip(.465,.026,'#6b6857');
   p.quad(at(0,-.113),at(.091,-.113),at(.091,.902),at(0,.902),'#555d52');
  }
 }
 for(const b of plan.bridges.slice(0,16)){
  if(sector(b.x,b.z)===part)deck(p,b,ground);
 }
}

function border(plan){
 const shore=shoreline(plan),banks=[[],[],[],[]];
 for(let i=0;i<shore.length;i++){
  const [x,z]=shore[i],[a,b]=shore[(i+1)%shore.length];
  if(x===324&&a===324||z===-4622&&b===-4622)continue;
  const line=axis(x,z,a,b),n=Math.ceil(line.d/3.487);
  for(let j=0;j<n;j++){
   const s=line.d*j/n,u=line.d*(j+1)/n;
   const [m,k]=line.at((s+u)/2);
   if(m>1372&&Math.abs(incline.t(m,k))<11.41&&incline.s(m,k)>-39.245)continue;
   banks[sector(m,k)].push([...line.at(s),...line.at(u)]);
  }
 }
 return banks;
}

function trees(p,o){
 const list=[];
 for(const [x0,x1,z]of [[704,850,-5007.898],[936,1074,-5007.813],[1123,1328,-4986.201]]){
  for(let x=x0;x<x1;x+=8.676){
   const y=o.ground(x,z),r=2.829+.758*Math.sin(x);
   list.push([x,z,r,y,y+r+2.314,Math.round(x*78),true]);
  }
 }
 return canopy(p,o,list,true,'Canal walk');
}

export function canalSite(o){
 const banks=border(o.plan);
 const parts=[
  ['Ebisugawa',521,-5220,197,250,132,[0]],['Jingū-michi',913,-4996,206,22,139,[1,2,3]],
  ['Okazaki harbor',1262,-4982,154,87,143,[4]],['Shirakawa link',791,-4802,92,181,113,[5,6,7,8,9,10,11]]
 ];
 const entries=parts.map(([name,x,z,w,d,r,ids],i)=>[name,x,z,w,d,r,p=>{
  edging(p,o,i,banks);
  return surface(o,ids);
 }]);
 entries.push(['Cherry walk',1004,-4997,330,17,116,p=>trees(p,o)]);
 return entries;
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
