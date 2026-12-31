import {templeMaterial} from './kyoto-honganji-light.mjs';
import {templeUV} from './kyoto-honganji-prints.mjs';
import {bronze,granite,oak,roof,shadow,slate} from './kyoto-honganji-timber.mjs';

export function gardenPaint(plan){
 const finish=templeMaterial(),map=finish.material.map;
 if(!map)return finish;
 map.name='Kyoto · Shōsei-en timber and visitor plan';
 const c=map.image.getContext('2d'),n=map.image.width;
 const ink='#3f3125',gold='#e8c987';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const type=(text,x,y,size,w,color)=>{
  c.font='bold '+size+'px "Hiragino Mincho ProN", "Noto Serif CJK JP", serif';
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y,w);
 };
 function area(id,draw){
  const [a,b,u,v]=templeUV[id];
  const w=(u-a)*n+2,h=(v-b)*n+2;
  c.save();c.translate(a*n-1,(1-v)*n-1);c.beginPath();c.rect(0,0,w,h);c.clip();
  draw(w,h);c.restore();
 }
 for(const [id,ja,en] of [
  ['gate','渉 成 園','SHŌSEI-EN GARDEN'],['square','参 観 受 付','RECEPTION'],
  ['seal','渉 成 園','SHŌSEI-EN'],['hall','侵雪橋','SHINSETSU-KYŌ'],['amida','回棹廊','KAITŌRŌ']
 ]){
  area(id,(w,h)=>{
   rect(0,0,w,h,id==='square'?'#365244':ink);
   rect(3,3,w-6,h-6,gold);rect(4,4,w-8,h-8,'#392f29');
   type(ja,w*.5,h*.37,h*.46,w-15,'#f4ebd6');
   type(en,w*.5,h*.76,h*.22,w-15,gold);
  });
 }
 area('plan',(w,h)=>{
  rect(0,0,w,h,'#e9dfc8');rect(0,0,w,26,ink);
  type('渉成園   Garden map',w/2,14,17,w-11,'#fbf0d7');
  c.translate(57,32);c.scale(.81,.623);c.translate(981,2795);
  const wire=ring=>{c.beginPath();for(const [x,z] of ring)c.lineTo(x,z);};
  const draw=(ring,color)=>{wire(ring);c.fillStyle=color;c.fill();};
  draw(plan.garden,'#b1c580');
  for(const pool of [plan.pond.outer,...plan.pools])draw(pool,'#528393');
  for(const island of plan.pond.inner)draw(island,'#7d9c58');
  for(const {points} of plan.buildings)draw(points,'#705640');
  for(const path of plan.paths){
   wire(path.line);c.strokeStyle=path.tags.bridge?'#9e5f2b':'#f4edd6';c.lineWidth=2.5;c.stroke();
  }
  c.beginPath();c.arc(-971,-2694,5,0,Math.PI*2);c.fillStyle='#b0231d';c.fill();
 });
 area('frieze',(w,h)=>{
  rect(0,0,w,h,'#6e6557');
  let seed=984;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<470;i++)rect(w*rand(),h*rand(),.54+rand(),4+11*rand(),i%3?'#291d1748':'#dbcf9f5e');
 });
 return finish;
}

export const boards=[
 [-954.689,-2688.978,'plan',1.96,1.29,Math.PI],
 [-980.067,-2696.713,'gate',2.38,.72,-Math.PI/2],
 [-846.962,-2679.735,'hall',1.24,.445,Math.PI],
 [-804.415,-2689.379,'amida',1.24,.445,-Math.PI/2]
];

function gate(p,grade){
 const x=-977.54,z=-2693.063,y=grade(x,z);
 for(const s of [-1,1]){
  const w=z+s*2.57;
  for(const u of [-1,1]){
   p.box(x+.91*u,y+1.5,w,.35,3.29,.37,oak);
   p.box(x+.91*u,y+.17,w,.51,.43,.53,granite);
   p.box(x+.91*u,y+2.86,z,.57,.33,6.71,shadow);
  }
  p.box(x,y+1.45,w,1.9,3.02,.21,shadow);
  p.panel(x,y+1.46,w-.119*s,1.8,2.79,'door','#cab9a6',s===1?Math.PI:0);
  p.box(x,y+2.92,w,3.21,.31,.44,oak);
  p.panel(x+s*1.21,y+2.87,z,1.38,.45,'seal','#fff',s*Math.PI/2);
 }
 roof(p,x,y+3.3,z,8.62,4.79,1.65,false);
}

function rockWall(p,plan,grade){
 const [a,b]=plan.fences.find(w=>w.id==='way/1213309448').points;
 let state=799;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const palette=['#8b877c','#7c7972','#696961','#9f9785','#93907f'];
 const length=a[1]-b[1],at=t=>[a[0]+t*(b[0]-a[0])/length,a[1]-t];
 for(let j=0;j<6;j++){
  for(let l=0;l<length;){
   const r=Math.min(length,l+.55+rand()*1.18),[x,z]=at((l+r)*.5);
   const h=grade(x,z)+j*.405;
   p.quad([x-.32,h,z+(r-l)*.5],[x-.32,h,z-(r-l)*.5],
    [x-.32,h+.395,z-(r-l)*.5],[x-.32,h+.395,z+(r-l)*.5],palette[Math.floor(rand()*5)],'stone',.72,.98);
   l=r;
  }
 }
 const [x,z]=at(length*.5),y=grade(x,z);
 p.box(x,y+1.12,z,.51,2.58,length,shadow);
 p.box(x,y+2.48,z,.79,.145,length+.11,slate);
}

export function approach(p,plan,grade){
 gate(p,grade);rockWall(p,plan,grade);
 for(const [x,z,label,w,h,yaw] of boards){
  const dx=Math.sin(yaw),dz=Math.cos(yaw);
  const y=grade(x,z)+(h<.5?.96:1.55);
  for(const s of [-1,1])p.box(x+dz*w*.38*s,y-.43,z-dx*w*.38*s,.09,h<.5?1.31:2.44,.09,oak);
  p.box(x,y,z,w+.14,h+.11,.145,bronze,yaw);
  p.panel(x+.087*dx,y,z+.087*dz,w,h,label,'#fff',yaw);
  p.box(x,y+h*.5+.12,z,w+.29,.123,.41,slate,yaw);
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
