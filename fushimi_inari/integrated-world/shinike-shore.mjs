import {listeningGarden} from './shinike-irises.mjs';
import * as THREE from 'three';
import {shoreGranite} from './shinike-granite.mjs';

// Small groups of streamside sedges and weathered stone. Sample the *cut*
// collar instead of the original terrain; the two differ by metres on the
// far bank. A single local mesh, with contact shading baked into its roots.
export function buildShinikeShore({ring,waterLevel:level},soil,clearLand,terrain){
 if(!soil)return null;
 const positions=[],colors=[],indices=[],uv=[];
 let seed=29573,tufts=0,stones=0;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const vertex=(x,y,z,c,light,u=.5/128,v=.5/128)=>{
  positions.push(x,y,z);uv.push(u,v);
  colors.push(c.r*light,c.g*light,c.b*light);
 };
 const color=new THREE.Color();
 function sedge(x,y,z,h,near){
  const blades=7+Math.floor(rand()*5);
  const hue=rand();
  for(let i=0;i<blades;i++){
   const t=i/blades,a=2.4*i+rand()*.63,dx=Math.cos(a),dz=Math.sin(a);
   const len=h*(.67+.46*rand()),bend=len*(.16+t*.69),height=len*(1.05-.66*t*t);
   const w=Math.min(.017,len*(.018+.023*rand())),lean=rand()*.08;
   const j=positions.length/3;
   color.setHSL(.17+hue*.06+rand()*.028,.33+rand()*.28,.093+.17*rand());
   for(const side of [-1,1])vertex(x+dx*.026+side*dz*w,y-.041,z+dz*.026-side*dx*w,color,.17);
   if(!near){
    vertex(x+dx*bend+lean,y+height,z+dz*bend,color,1.24);
    indices.push(j,j+1,j+2);
    continue;
   }
   for(const side of [-1,1])vertex(x+dx*bend*.39+side*dz*w*.72,y+height*.82,z+dz*bend*.39-side*dx*w*.72,color,.73);
   vertex(x+dx*bend+lean,y+height,z+dz*bend,color,1.26);
   indices.push(j,j+1,j+2,j+2,j+1,j+3,j+2,j+3,j+4);
  }
  tufts++;
 }
 // Keep the irregular, flattened crown and bevel close to the visitor.
 // Across the water a single shoulder and summit read the same at this scale.
 function stone(x,y,z,r,near){
  const a=rand()*Math.PI,c=Math.cos(a),s=Math.sin(a),flatten=.41+rand()*.37;
  const tone=.09+rand()*.133,moss=rand();
  const count=near?8:5,base=positions.length/3;
  const width=.56+.38*moss;
  function point(i,radius,lift){
   const theta=i*Math.PI*2/count,fault=Math.sin(i*7.34+x*3.8+z);
   const u=Math.cos(theta)*radius*(1+.17*fault);
   const w=Math.sin(theta)*radius*width*(1+.18*Math.sin(i*5.3+z));
   const h=lift*flatten+u*.18+w*.13+.06*fault;
   const top=THREE.MathUtils.smoothstep(lift,-.1,1);
   const wet=THREE.MathUtils.smoothstep(y+r*h,level-.03,level+.21);
   const green=top*moss*.79;
   color.setRGB(tone*(1-.28*green),tone*(1+.27*green),tone*(.96-.61*green));
   vertex(x+(c*u-s*w)*r,y+r*h,z+(s*u+c*w)*r,color,
    (.11+top*.85+fault*.069)*(.47+.53*wet),x+r*(u+.62*h)*1.97,z+r*(w-.74*h)*1.97);
  }
  const bands=near?3:2;
  for(let j=0;j<bands;j++)for(let i=0;i<count;i++){
   point(i,[.91,1,.69][j],[-.93,.45,.91][j]);
   if(!j)continue;
   const left=base+j*count+i,right=base+j*count+(i+1)%count;
   indices.push(left-count,left,right,right,right-count,left-count);
  }
  const tip=positions.length/3;
  point(0,.11,1.02);
  for(let i=0;i<count;i++)indices.push(tip,tip-count+(i+1)%count,tip-count+i);
  stones++;
 }
 // The first edge is the open, low bank. Leave the pier and altar clear.
 for(let edge=0;edge<ring.length;edge++){
  if(edge===1||edge===2)continue;
  const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
  const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
  const near=edge===0;
  for(let d=.48+rand();d<length-.3;d+=(near?.87:2.5)+rand()*(near?1.52:3.91)){
   const px=x+d*dx,pz=z+d*dz;
   if(!clearLand(px,pz,.43))continue;
   // Locate the wet edge even on very narrow sections of the bank.
   let dry=0,wet=4.1;
   for(let j=0;j<9;j++){
    const t=(dry+wet)*.5;
    if(soil(px-dz*t,pz+dx*t)>level)dry=t;
    else wet=t;
   }
   const openBank=near&&pz< -119;
   const crest=near&&(openBank||rand()<.65),patch=.24+.53*rand();
   const size=(openBank?.32:near?.18:.28)+.32*rand();
   const count=(openBank?5:2)+Math.floor(rand()*5);
   for(let i=0;i<count;i++){
    const t=crest?.022+rand()*.062:Math.max(.02,dry-rand()*.24);
    const along=(rand()-.5)*patch*2;
    const ax=px-dz*t+dx*along,az=pz+dx*t+dz*along,ay=soil(ax,az);
    if(!(ay>level-.105)||!clearLand(ax,az,.25))continue;
    if(i===0||rand()<.2)stone(ax,ay,az,(.1+rand()*.31)*(openBank?1.17:near?.82:1.29),near);
    else sedge(ax,ay,az,size*(.68+.52*rand()),near);
   }
  }
 }
 // The crest is the seam between two different height fields. Scatter
 // small outcrops on the dry side as well, without encroaching on the path.
 if(terrain){
  const [[x,z],[u,v]]=ring,length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
  for(let d=length*.54;d<length-.42;d+=.55+rand()*.94){
   const radius=(.25+rand()*.34)*(.8+.33*Math.cos(d*1.74));
   for(let i=0;i<5;i++){
    const t=.025+rand()*(i?.95:.44),along=d+(i?(rand()-.5)*1.24:0);
    const ax=x+t*dz+dx*along,az=z-t*dx+dz*along,ay=terrain(ax,az);
    const r=i?radius*.37:radius;
    if(!(ay>level)||!clearLand(ax,az,r+.08))continue;
    if(i<2)stone(ax,ay-r*.19,az,r,true);
    else sedge(ax,ay,az,.14+rand()*.28,true);
   }
  }
 }
 const blooms=listeningGarden({terrain,clearLand,level,vertex,
  count:()=>positions.length/3,triangle:(a,b,c)=>indices.push(a,b,c)});
 if(!indices.length)return null;
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Uint8BufferAttribute(colors.map(c=>Math.round(c*255)),3,true));
 geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const map=shoreGranite();
 const material=new THREE.MeshStandardMaterial({map,roughness:.91,side:THREE.DoubleSide,vertexColors:true});
 material.addEventListener('dispose',()=>map.dispose());
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='Shin-ike · sedges and mossy stones';
 mesh.receiveShadow=true;mesh.userData={tufts,stones,blooms,triangles:indices.length/3};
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
