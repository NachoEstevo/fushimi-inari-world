import * as THREE from 'three';
import {turnedBands} from './peak-worship.mjs';

// The approach follows the measured post pairs. The outer stone gate
// faces the branching road. Three bamboo torii turn towards the red gate.
const gates=[
 [-7.28,-8.98,-5.19,-14.15,4.67,'stone'],
 [-2.58,-6.36,-.82,-6.43,2.62,'bamboo'],
 [-2.5,-4.88,-.75,-4.94,2.66,'bamboo'],
 [-1.77,-2.73,-.06,-3.08,2.61,'bamboo'],
 [-1.1,.06,1.23,.24,3.39,'red']
];

export function suehiroGates({face,ground,barrier,letter}){
 for(const [l,v,r,w,h,kind] of gates){
  const span=Math.hypot(r-l,w-v),a=(r-l)/span,b=(w-v)/span;
  const stone=kind==='stone',bamboo=kind==='bamboo';
  const radius=stone?.214:bamboo?.067:.148;
  const color=stone?0xb4b0a1:bamboo?0x81916a:0xd4422d;
  const shadow=stone?0x777669:bamboo?0x504e35:0x7d281e;
  const crown=stone?0x88877a:0x343234,black=0x262426;
  const base=(ground(l,v)+ground(r,w))/2;
  const p=(x,y,z)=>[(l+r)/2+a*x-b*z,base+y,(v+w)/2+a*z+b*x];
  for(const [u,z]of [[l,v],[r,w]]){
   const foot=ground(u,z),f=foot+.1;
   const bands=[[foot-.39,radius*1.51,0x89857a],[f,radius*1.51,0xb0ac9c],[f,radius*1.15,stone?shadow:black],
    [f+(bamboo?.13:.52),radius*1.15,shadow],[f+(bamboo?.16:.55),radius,color],
    [base+h-.16,radius*.91,shadow],[base+h-.095,radius*1.14,crown],[base+h-.055,radius*1.14]];
   turnedBands(face,u,z,bands,bamboo?8:12);
   if(bamboo)for(let i=1;i<=5;i++){
    const y=base+.387*i;
    turnedBands(face,u,z,[[y-.02,.067,shadow],[y,.075,color],[y+.017,.066]],7);
   }
   barrier(u,z,radius*1.15,foot,h);
  }
  function beam(l,r,z,t,y1,y2,h,tint){
   const end=(x,y)=>[p(x,y,z),p(x,y,t),p(x,y+h,t),p(x,y+h,z)];
   const a=end(l,y1),b=end(r,y2);
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    face([a[i],b[i],b[j],a[j]],tint,i===0?.56:1);
   }
   return [a,b];
  }
  const bar=(half,z,t,y,h,tint)=>{
   const [l,r]=beam(-half,half,z,t,y,y,h,tint);
   face(l,tint,.78);face(r,tint,.78);
  };
  const lintel=h-(bamboo?.467:stone?.94:.786);
  const w2=span*(stone?.633:.769);
  bar(w2,-radius*.65,radius*.65,lintel,bamboo?.078:radius*1.43,color);
  if(bamboo){
   bar(w2+.054,-.067,.067,h-.135,.121,color);
   continue;
  }
  const end=span*(stone?.705:.895),lift=x=>h-.17+(x/end)**4*radius;
  for(let i=0;i<10;i++){
   const x=end*(i/5-1),u=end*((i+1)/5-1);
   for(const j of [0,1]){
    const t=j?radius*1.56:radius*1.25,y=j?radius*.99:0;
    const [l,r]=beam(x,u,-t,t,lift(x)+y,lift(u)+y,radius*(j?.63:.99),j?crown:color);
    if(i===0)face(l,crown);if(i===9)face(r,crown);
   }
  }
  const height=stone?.901:.719,z=-radius*1.72,width=height*.402,center=(lintel+h)/2-.011;
  bar(width*.59,z,.052,center-height*.542,height*1.084,0x4f3225);
  function paint(key,x,y,z,width,height){
   const l=x-width/2,r=x+width/2,t=y+height/2,s=y-height/2;
   letter(key,[p(l,s,z),p(r,s,z),p(r,t,z),p(l,t,z)]);
  }
  bar(width*.689,z-.044,.087,center+height*.548,.051,0x392b20);
  paint('name',0,center,z-.005,width,height);
  if(!stone)for(const s of [-1,1])paint(s>0?'offer':'dedicate',s*span/2,lintel+.124,-radius-.003,.214,.225);
 }
}

const tiles={name:[0,0,93,256],asada:[96,0,37,256],frog:[136,0,248,144],offer:[136,148,110,108],dedicate:[254,148,110,108],seven:[388,0,124,204]};

// The gate tablets, the offering inscription and two named stones
// share a single opaque atlas. The smaller names are left unlettered.
export function suehiroInscriptions(labels,createCanvas){
 if(!createCanvas)return null;
 const canvas=createCanvas();canvas.width=512;canvas.height=256;
 const c=canvas.getContext('2d');
 c.textAlign='center';c.textBaseline='middle';
 const text=(word,x,y,dx,dy,size,color)=>{
  c.font='bold '+size+'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
  c.fillStyle=color;
  for(const [i,glyph] of [...word].entries())c.fillText(glyph,x+dx*i,y+dy*i);
 };
 c.fillStyle='#c6c4b1';c.fillRect(0,0,512,256);
 c.fillStyle='#352620';c.fillRect(0,0,95,256);
 c.strokeStyle='#c69750';c.lineWidth=3;c.strokeRect(6,7,81,242);
 text('末廣大神',46,44,0,56,54,'#ffdd83');
 c.fillStyle='#77745e';c.fillRect(95,0,40,256);
 text('阿佐田哲也大神',114,22,0,35,32,'#201b14');
 text('福かえる',170,42,60,0,49,'#722e25');
 text('賽銭箱',199,105,61,0,46,'#612923');
 c.fillStyle='#d4422d';c.fillRect(136,146,248,110);
 text('奉納',191,203,118,0,89,'#2c1c18');
 // The cracked inscription reads from right to left. The smaller
 // lines below the two titles are too damaged to transcribe safely.
 c.fillStyle='#c7bda2';c.fillRect(386,0,126,256);
 c.strokeStyle='#8c7a5e';c.lineWidth=2;c.strokeRect(392,7,115,37);c.strokeRect(392,49,115,149);
 text('神明大祠七',406,26,22,0,21,'#392d20');
 text('冝長孫子榮繁買商',404,63,13,0,13,'#514331');
 const points=[],uv=[];
 for(const [key,quad]of labels){
  const [x,y,w,h]=tiles[key];
  for(const i of [0,1,2,0,2,3]){
   points.push(...quad[i]);uv.push((x+(i===1||i===2?w-1:1))/512,1-(y+(i<2?h-1:1))/256);
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map,roughness:.844}));
 mesh.name='Suehiro Ōkami · inscriptions';mesh.receiveShadow=true;
 return mesh;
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
