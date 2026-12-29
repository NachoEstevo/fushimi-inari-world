import * as THREE from 'three';

// 2016 Townphoto, k01101. Project the warning strips across the existing
// triangles in hall coordinates. In particular the oblique yellow strip
// meets the road across the seam between the lowest step and its apron.
const width=512,height=368;
const sx=v=>7+(3.3-v)*90.5,sy=u=>8+90.5*u;

function streetStone(){
 if(!globalThis.document?.createElementNS)return null;
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 const c=canvas.getContext('2d');
 if(!c)return null;
 let seed=504;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 function fill(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h);
 }
 function fade(x,y,w,h,across,...colors){
  const g=c.createLinearGradient(x,y,x+(across?w:0),y+(across?0:h));
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  fill(x,y,w,h,g);
 }
 function studs(v,u,slope,n){
  c.save();c.translate(sx(v),sy(u));c.rotate(slope);
  for(let i=0;i<n;i++){
   fill(i*30,-15,30,30,'#906d25');fill(i*30,-15,29.3,29.3,'#dbae36');
   for(let j=0;j<6;j++)for(let k=0;k<6;k++){
    const x=i*30+j*5+2,y=-12.5+k*5;
    fill(x-1,y-1,3.3,3.3,'#644514');fill(x-1.3,y-1.5,3,3,'#efc249');
    fill(x-1.2,y-1.5,2.2,.72,'#f9db85');
   }
  }
  c.restore();
 }
 fill(0,0,width,height,'#a8a7a1');
 for(let i=0;i<19;i++)for(let j=0;j<7;j++){
  const x=sx(3.3-.3*i),y=sy(j*.3);
  fill(x,y,27.2,27.2,j>1&&j<5?'#97958d':'#a39d92');
  fill(x,y,26.45,26.48,random()>.6?'#bdbbb3':'#b6b4aa');
 }
 for(let i=0;i<3;i++){
  const left=sx(2.2),right=sx(-2.2),y=sy(.60+.30*i);
  fill(left,y-4,right-left,3.9,'#7d776b');
  fill(left,y-5,right-left,1,'#c9c6b9');
  for(let j=1;j<4;j++)fill(left,y-j,right-left,.6,'#29271f');
  fade(left,y,right-left,9,false,'#201b12a3','#110d0300');
 }
 for(const x of [sx(2.2),sx(-2.2)]){
  for(const y of [sy(.6),sy(1.5)]){
   const g=c.createRadialGradient(x,y,1,x,y,17);
   g.addColorStop(0,'#1a0f09b4');g.addColorStop(1,'#23160e00');fill(x-17,y-17,34,34,g);
  }
 }
 // Turn the tactile path at the threshold and lead it down toward
 // Hommachi. Stay below the grooves on the two intermediate steps.
 for(let i=0;i<5;i++)fill(sx(.143)+5.9*i,0,3,32,'#dcb141');
 studs(1.49,.285,0,9);
 studs(1.891,1.671,-.071,11);
 fade(0,0,width,66,false,'#241b1455','#2e211700');
 // Smooth slope alongside the hall.
 for(let i=0;i<31;i++){
  const x=i*16.1;
  fill(x,197,15.8,75,i%3?'#b1ada1':'#aea99d');
  for(let y=207;y<276;y+=16)fill(x,y,16,.59,'#665e4f87');
 }
 fade(0,197,width,78,false,'#241b1489','#1c140500','#41352b27');
 // Large panels with runoff at the joints and narrow exposed risers.
 for(const [y,h,w]of [[280,51,64],[337,31,42]]){
  fill(0,y,width,h,'#a9a8a1');
  for(let i=0;i<width;i+=w){
   fill(i,y,1.65,h,'#67635b');
   for(let j=0;j<4;j++)fill(i+random()*6,y,1,random()*h,'#36251433');
   if(y===280)for(const x of [i+8,i+w-7])for(const v of [13,39])fill(x,y+v,1.4,1.4,'#594f47');
  }
  fade(0,y,width,h,false,'#251f1b44','#17120c00','#190f096a');
 }
 for(let i=0;i<32000;i++)fill(random()*width,random()*height,.4+random()*1.6,.6+random(),i%2?'#412d1b26':'#fffbe332');
 const map=new THREE.CanvasTexture(canvas);
 map.name='JR Inari · grained stone and warning tiles';
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 return map;
}

export function dressInariSteps(geometry,material,layout){
 const {position:p,normal}=geometry.attributes;
 const coords=new Float32Array(p.count*2);
 const at=i=>layout.relative(p.getX(i),p.getZ(i));
 for(let i=0;i<p.count;i+=3){
  const pts=[at(i),at(i+1),at(i+2)],us=pts.map(t=>t[0]),vs=pts.map(t=>t[1]);
  const ramp=Math.min(...vs)>3.2999,flat=Math.abs(normal.getY(i))>.8;
  const across=Math.max(...vs)-Math.min(...vs)>Math.max(...us)-Math.min(...us);
  const riser=across&&!ramp&&us[0]>.59&&us[0]<1.21&&Math.max(...vs)<2.201;
  const high=Math.max(p.getY(i),p.getY(i+1),p.getY(i+2));
  pts.forEach(([u,v],j)=>{
   const drop=high-p.getY(i+j);
   let x,y;
   if(flat){
    x=ramp?6+(v-3.3)*53.67:sx(v);
    y=ramp?203+u*53.67:sy(u);
   }else if(riser){
    x=256-v*112;y=341+drop*143;
   }else{
    x=across?7+(v+2.2)*33:7+u*160;y=285+drop*61;
   }
   coords[(i+j)*2]=Math.max(4,Math.min(508,x))/width;
   coords[(i+j)*2+1]=1-Math.min(flat?272:riser?364:328,y)/height;
  });
 }
 geometry.setAttribute('uv',new THREE.BufferAttribute(coords,2));
 const map=streetStone();
 if(map){material.map=map;material.color.set('#ffffff');}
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
